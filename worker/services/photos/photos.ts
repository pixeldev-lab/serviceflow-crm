import type { JobDetailsInterface, JobPhotosInterface } from '@shared/types';

import { ApiError } from '../../helpers';
import { getJobDetails, parseJobPhotos } from '../jobs';
import { JOB_PHOTOS_SQL, UPDATE_JOB_PHOTOS_SQL } from './constants';
import type { JobPhotosRowInterface } from './types';

const CHANGED_MESSAGE = "The job's photos changed meanwhile. Reload the page and try again.";

/** Removes a demo photo from the job (photos the visitor adds live in their browser). */
export const deleteJobPhoto = async (
  db: D1Database,
  workspaceId: string,
  jobId: string,
  photoId: string,
): Promise<JobDetailsInterface> => {
  const row = await db
    .prepare(JOB_PHOTOS_SQL)
    .bind(workspaceId, jobId)
    .first<JobPhotosRowInterface>();

  if (!row) {
    throw new ApiError('NOT_FOUND', 'Job not found.');
  }

  const photos = parseJobPhotos(row.photos);

  if (![...photos.before, ...photos.after].some((photo) => photo.id === photoId)) {
    throw new ApiError('NOT_FOUND', 'Photo not found.');
  }

  const nextPhotos: JobPhotosInterface = {
    before: photos.before.filter((photo) => photo.id !== photoId),
    after: photos.after.filter((photo) => photo.id !== photoId),
  };
  // Only if nobody changed them since they were read.
  const result = await db
    .prepare(UPDATE_JOB_PHOTOS_SQL)
    .bind(workspaceId, jobId, JSON.stringify(nextPhotos), row.photos)
    .run();

  if (result.meta.changes === 0) {
    throw new ApiError('CONFLICT', CHANGED_MESSAGE);
  }

  return getJobDetails(db, workspaceId, jobId);
};
