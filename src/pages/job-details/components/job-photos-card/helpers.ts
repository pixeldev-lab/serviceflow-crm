import type { JobPhotoGroupType, JobPhotosInterface, JobStatusType } from '@shared/types';

import { PhotoStoreError } from '@/api';

import {
  ACCEPTED_PHOTO_TYPES,
  ENCODE_QUALITIES,
  ENCODED_TYPES,
  JOB_PHOTO_LIMITS,
  MAX_SOURCE_BYTES,
  PHOTO_ERROR_MESSAGES,
  PHOTO_STORE_ERROR_MESSAGES,
} from './constants';
import type {
  EncodeImageType,
  JobPhotoAddErrorType,
  PreparedPhotoInterface,
  ScaledSizeInterface,
} from './types';

/** "Before photo", or "Before photo 2 of 3" when the group has several. */
export const getPhotoAlt = (label: string, index: number, count: number) =>
  count > 1 ? `${label} photo ${index + 1} of ${count}` : `${label} photo`;

/**
 * Why a photo cannot be added to the group of this job, or null when it can: "before" fits any job
 * except a cancelled one, "after" only a job in progress or completed; a group holds a limited number.
 */
export const getJobPhotoAddError = (
  status: JobStatusType,
  group: JobPhotoGroupType,
  photos: JobPhotosInterface,
): JobPhotoAddErrorType | null => {
  if (status === 'cancelled') {
    return 'cancelled';
  }

  if (group === 'after' && status !== 'in_progress' && status !== 'completed') {
    return 'not_started';
  }

  return photos[group].length >= JOB_PHOTO_LIMITS.perGroup ? 'group_full' : null;
};

/** "Up to 6 before photos. Delete one to add another." */
export const getGroupFullMessage = (group: JobPhotoGroupType) =>
  `Up to ${JOB_PHOTO_LIMITS.perGroup} ${group} photos. Delete one to add another.`;

/** A message for the user (the file is refused before anything is saved). */
export class PhotoPrepareError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PhotoPrepareError';
  }
}

/** The data was reset while the photo was prepared. */
export const isPhotoDropped = (error: unknown) =>
  error instanceof PhotoStoreError && error.code === 'workspace_changed';

/** What a toast says when a photo was not added. */
export const toAddErrorToast = (error: unknown, group: JobPhotoGroupType) => {
  if (error instanceof PhotoStoreError && error.code !== 'workspace_changed') {
    return error.code === 'group_full'
      ? getGroupFullMessage(group)
      : PHOTO_STORE_ERROR_MESSAGES[error.code];
  }

  return error instanceof PhotoPrepareError ? error.message : error;
};

/** What a toast says when a photo was not deleted. */
export const toDeleteErrorToast = (error: unknown) =>
  error instanceof PhotoStoreError ? PHOTO_ERROR_MESSAGES.delete : error;

/** Fits the longest side into `maxSide`; smaller images keep their size. */
export const getScaledSize = (
  width: number,
  height: number,
  maxSide: number,
): ScaledSizeInterface => {
  const scale = Math.min(1, maxSide / Math.max(width, height));

  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
};

/**
 * Encodes at the first quality that fits `maxBytes`, as WebP or — when the browser cannot encode
 * WebP and hands back another type — as JPEG.
 */
export const encodeWithinLimit = async (
  encode: EncodeImageType,
  size: ScaledSizeInterface,
  maxBytes: number,
): Promise<Blob> => {
  for (const type of ENCODED_TYPES) {
    for (const quality of ENCODE_QUALITIES) {
      const blob = await encode(size, type, quality);

      if (!blob || blob.type !== type) {
        break;
      }

      if (blob.size <= maxBytes) {
        return blob;
      }
    }
  }

  throw new PhotoPrepareError(PHOTO_ERROR_MESSAGES.encode);
};

export const checkPhotoFile = (file: File) => {
  if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) {
    throw new PhotoPrepareError(PHOTO_ERROR_MESSAGES.type);
  }

  if (file.size > MAX_SOURCE_BYTES) {
    throw new PhotoPrepareError(PHOTO_ERROR_MESSAGES.size);
  }
};

const createCanvasEncoder =
  (bitmap: ImageBitmap): EncodeImageType =>
  (size, type, quality) => {
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext('2d');

    if (!context) {
      return Promise.resolve(null);
    }

    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, size.width, size.height);

    return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
  };

/**
 * Resizes a picked image in the browser: a 1600 px photo and a 320 px thumbnail. Camera rotation
 * (EXIF) is applied by the decoder, and the re-encode drops the photo's metadata (location).
 */
export const preparePhoto = async (file: File): Promise<PreparedPhotoInterface> => {
  checkPhotoFile(file);

  let bitmap: ImageBitmap;

  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new PhotoPrepareError(PHOTO_ERROR_MESSAGES.decode);
  }

  try {
    const encode = createCanvasEncoder(bitmap);
    const { width, height } = bitmap;

    return {
      photo: await encodeWithinLimit(
        encode,
        getScaledSize(width, height, JOB_PHOTO_LIMITS.photoMaxSide),
        JOB_PHOTO_LIMITS.maxPhotoBytes,
      ),
      thumb: await encodeWithinLimit(
        encode,
        getScaledSize(width, height, JOB_PHOTO_LIMITS.thumbMaxSide),
        JOB_PHOTO_LIMITS.maxThumbBytes,
      ),
    };
  } finally {
    bitmap.close();
  }
};
