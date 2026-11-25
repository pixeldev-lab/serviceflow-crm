import type { JobPhotoAddErrorType } from '../types/index.ts';
import { JOB_PHOTO_LIMITS } from './job-photos.ts';

/** Why a photo cannot be added; shown by the API and next to the disabled upload tile. */
export const JOB_PHOTO_ADD_ERROR_MESSAGES: Record<JobPhotoAddErrorType, string> = {
  cancelled: 'Photos cannot be added to a cancelled job.',
  not_started: 'After photos can be added once the job is in progress.',
  job_full: `A job can have up to ${JOB_PHOTO_LIMITS.perJob} photos. Delete one to add another.`,
  workspace_full: `This demo can hold up to ${JOB_PHOTO_LIMITS.perWorkspace} added photos. Delete one to add another.`,
};
