import { JOB_PHOTO_LIMITS, UPLOADED_PHOTO_ID_PREFIX } from '../constants/index.ts';
import type {
  JobPhotoAddErrorType,
  JobPhotoGroupType,
  JobPhotoInterface,
  JobPhotosInterface,
  JobStatusType,
} from '../types/index.ts';

/** Uploads live in R2; demo photos are static files and cannot be removed from storage. */
export const isUploadedPhoto = (photo: JobPhotoInterface): boolean =>
  photo.id.startsWith(UPLOADED_PHOTO_ID_PREFIX);

/**
 * Why a photo cannot be added to the group, or null when it can: "before" fits any job except a
 * cancelled one, "after" only a job in progress or completed; a job holds a limited number.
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

  return photos.before.length + photos.after.length >= JOB_PHOTO_LIMITS.perJob ? 'job_full' : null;
};
