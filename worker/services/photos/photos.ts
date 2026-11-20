import {
  JOB_PHOTO_ADD_ERROR_MESSAGES,
  JOB_PHOTO_GROUPS,
  JOB_PHOTO_LIMITS,
  JOB_PHOTO_UPLOAD_FIELDS,
} from '@shared/constants';
import { getJobPhotoAddError, isUploadedPhoto } from '@shared/helpers';
import type { JobDetailsInterface, JobPhotoGroupType, JobPhotosInterface } from '@shared/types';

import { RATE_LIMITS } from '../../constants';
import { ApiError, createId, getClientIpHash } from '../../helpers';
import { getJobDetails, parseJobPhotos } from '../jobs';
import { enforceRateLimit } from '../rate-limit';
import {
  JOB_PHOTOS_SQL,
  MAX_UPLOAD_BODY_BYTES,
  PHOTO_CACHE_CONTROL,
  PHOTO_FILE_PATTERN,
  THUMB_SUFFIX,
  UPDATE_JOB_PHOTOS_SQL,
  UPLOADED_PHOTOS_COUNT_SQL,
  WORKSPACE_UPLOADS_SQL,
} from './constants';
import {
  detectImageType,
  toPhotoFileName,
  toPhotoFileNameFromUrl,
  toPhotoKey,
  toPhotoUrl,
} from './helpers';
import type {
  CountRowInterface,
  JobPhotosRowInterface,
  PhotoStorageInterface,
  PhotoUploadInterface,
  UploadedImageInterface,
  UploadUrlsRowInterface,
} from './types';
import { deletePhotoKeys, reservePhotoUpload } from './usage';

const CHANGED_MESSAGE = "The job's photos changed meanwhile. Reload the page and try again.";

const fieldError = (path: string, message: string) =>
  new ApiError('VALIDATION_ERROR', message, [{ path, message }]);

const readImage = async (
  value: File | string | null,
  field: string,
  maxBytes: number,
): Promise<UploadedImageInterface> => {
  if (!value || typeof value === 'string') {
    throw fieldError(field, 'Choose an image to upload.');
  }

  if (value.size > maxBytes) {
    throw new ApiError('PAYLOAD_TOO_LARGE', 'The photo is too large.');
  }

  const bytes = await value.arrayBuffer();
  const contentType = detectImageType(new Uint8Array(bytes, 0, Math.min(bytes.byteLength, 12)));

  if (!contentType) {
    throw fieldError(field, 'The photo must be a JPEG or WebP image.');
  }

  return { bytes, contentType };
};

/** Reads and checks the multipart body: group, the resized photo and its thumbnail. */
export const readPhotoUpload = async (request: Request): Promise<PhotoUploadInterface> => {
  const declaredLength = Number(request.headers.get('Content-Length') ?? 0);

  if (declaredLength > MAX_UPLOAD_BODY_BYTES) {
    throw new ApiError('PAYLOAD_TOO_LARGE', 'The photo is too large.');
  }

  const body = await request.arrayBuffer();

  if (body.byteLength > MAX_UPLOAD_BODY_BYTES) {
    throw new ApiError('PAYLOAD_TOO_LARGE', 'The photo is too large.');
  }

  let form: FormData;

  try {
    form = await new Response(body, { headers: request.headers }).formData();
  } catch {
    throw new ApiError('BAD_REQUEST', 'Request body must be multipart form data.');
  }

  const group = form.get(JOB_PHOTO_UPLOAD_FIELDS.group);

  if (typeof group !== 'string' || !JOB_PHOTO_GROUPS.includes(group as JobPhotoGroupType)) {
    throw fieldError(JOB_PHOTO_UPLOAD_FIELDS.group, 'Choose "before" or "after".');
  }

  return {
    group: group as JobPhotoGroupType,
    photo: await readImage(
      form.get(JOB_PHOTO_UPLOAD_FIELDS.photo),
      JOB_PHOTO_UPLOAD_FIELDS.photo,
      JOB_PHOTO_LIMITS.maxPhotoBytes,
    ),
    thumb: await readImage(
      form.get(JOB_PHOTO_UPLOAD_FIELDS.thumb),
      JOB_PHOTO_UPLOAD_FIELDS.thumb,
      JOB_PHOTO_LIMITS.maxThumbBytes,
    ),
  };
};

const getJobPhotosRow = async (db: D1Database, workspaceId: string, jobId: string) => {
  const row = await db
    .prepare(JOB_PHOTOS_SQL)
    .bind(workspaceId, jobId)
    .first<JobPhotosRowInterface>();

  if (!row) {
    throw new ApiError('NOT_FOUND', 'Job not found.');
  }

  return row;
};

const countUploadedPhotos = async (db: D1Database, workspaceId: string) => {
  const { results } = await db
    .prepare(UPLOADED_PHOTOS_COUNT_SQL)
    .bind(workspaceId)
    .all<CountRowInterface>();

  return results.reduce((sum, row) => sum + row.count, 0);
};

/** Writes the new photos only if nobody changed them since `row` was read. */
const savePhotos = async (
  db: D1Database,
  workspaceId: string,
  jobId: string,
  row: JobPhotosRowInterface,
  photos: JobPhotosInterface,
): Promise<boolean> => {
  const result = await db
    .prepare(UPDATE_JOB_PHOTOS_SQL)
    .bind(workspaceId, jobId, JSON.stringify(photos), row.photos)
    .run();

  return result.meta.changes > 0;
};

const putImage = (bucket: R2Bucket, key: string, image: UploadedImageInterface) =>
  bucket.put(key, image.bytes, {
    httpMetadata: { contentType: image.contentType, cacheControl: PHOTO_CACHE_CONTROL },
  });

const toPhotoKeys = (workspaceId: string, urls: string[]) =>
  urls.flatMap((url) => {
    const fileName = toPhotoFileNameFromUrl(url);

    return fileName ? [toPhotoKey(workspaceId, fileName)] : [];
  });

const deleteFiles = (storage: PhotoStorageInterface, workspaceId: string, urls: string[]) =>
  deletePhotoKeys(storage.db, storage.bucket, toPhotoKeys(workspaceId, urls));

/**
 * Stores an upload in R2 and appends it to the job's group. Order: cheap checks, the rate limit
 * (one D1 write), the two R2 writes, then the guarded D1 update; a lost race removes the files.
 */
export const addJobPhoto = async (
  storage: PhotoStorageInterface,
  request: Request,
  workspaceId: string,
  jobId: string,
): Promise<JobDetailsInterface> => {
  const { db, bucket } = storage;
  const upload = await readPhotoUpload(request);
  const row = await getJobPhotosRow(db, workspaceId, jobId);
  const photos = parseJobPhotos(row.photos);
  const addError = getJobPhotoAddError(row.status, upload.group, photos);

  if (addError) {
    throw new ApiError('CONFLICT', JOB_PHOTO_ADD_ERROR_MESSAGES[addError]);
  }

  if ((await countUploadedPhotos(db, workspaceId)) >= JOB_PHOTO_LIMITS.perWorkspace) {
    throw new ApiError(
      'CONFLICT',
      `This demo workspace already has ${JOB_PHOTO_LIMITS.perWorkspace} uploaded photos. Delete some to add more.`,
    );
  }

  await enforceRateLimit(
    db,
    `photo-upload:${await getClientIpHash(request)}`,
    RATE_LIMITS.photoUpload,
  );
  await reservePhotoUpload(db, upload.photo.bytes.byteLength + upload.thumb.bytes.byteLength);

  const id = createId('pho');
  const photoFile = toPhotoFileName(id, upload.photo.contentType);
  const thumbFile = toPhotoFileName(id, upload.thumb.contentType, THUMB_SUFFIX);
  const photo = { id, src: toPhotoUrl(photoFile), thumb: toPhotoUrl(thumbFile) };

  await Promise.all([
    putImage(bucket, toPhotoKey(workspaceId, photoFile), upload.photo),
    putImage(bucket, toPhotoKey(workspaceId, thumbFile), upload.thumb),
  ]);

  const nextPhotos = { ...photos, [upload.group]: [...photos[upload.group], photo] };

  if (!(await savePhotos(db, workspaceId, jobId, row, nextPhotos))) {
    await deleteFiles(storage, workspaceId, [photo.src, photo.thumb]);
    throw new ApiError('CONFLICT', CHANGED_MESSAGE);
  }

  return getJobDetails(db, workspaceId, jobId);
};

/** Removes a photo from the job; an upload's files are deleted from R2 once the job is saved. */
export const deleteJobPhoto = async (
  storage: PhotoStorageInterface,
  workspaceId: string,
  jobId: string,
  photoId: string,
): Promise<JobDetailsInterface> => {
  const { db } = storage;
  const row = await getJobPhotosRow(db, workspaceId, jobId);
  const photos = parseJobPhotos(row.photos);
  const photo = [...photos.before, ...photos.after].find((item) => item.id === photoId);

  if (!photo) {
    throw new ApiError('NOT_FOUND', 'Photo not found.');
  }

  const nextPhotos = {
    before: photos.before.filter((item) => item.id !== photoId),
    after: photos.after.filter((item) => item.id !== photoId),
  };

  if (!(await savePhotos(db, workspaceId, jobId, row, nextPhotos))) {
    throw new ApiError('CONFLICT', CHANGED_MESSAGE);
  }

  if (isUploadedPhoto(photo)) {
    await deleteFiles(storage, workspaceId, [photo.src, photo.thumb]);
  }

  return getJobDetails(db, workspaceId, jobId);
};

/** An upload of the workspace in the cookie (no workspace is created for a missing cookie). */
export const getPhotoResponse = async (
  bucket: R2Bucket,
  workspaceId: string | null,
  fileName: string,
): Promise<Response> => {
  const object =
    workspaceId && PHOTO_FILE_PATTERN.test(fileName)
      ? await bucket.get(toPhotoKey(workspaceId, fileName))
      : null;

  if (!object) {
    throw new ApiError('NOT_FOUND', 'Photo not found.');
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('ETag', object.httpEtag);
  headers.set('Cache-Control', PHOTO_CACHE_CONTROL);
  headers.set('X-Content-Type-Options', 'nosniff');

  return new Response(object.body, { headers });
};

/**
 * R2 keys of a workspace's uploads, read from its jobs. Read before the workspace's data is
 * deleted; files that D1 does not know (a request that failed halfway) are removed by the
 * hourly reconcile.
 */
export const getWorkspacePhotoKeys = async (db: D1Database, workspaceId: string) => {
  const { results } = await db
    .prepare(WORKSPACE_UPLOADS_SQL)
    .bind(workspaceId)
    .all<UploadUrlsRowInterface>();

  return toPhotoKeys(
    workspaceId,
    results.flatMap((row) => [row.src, row.thumb]),
  );
};
