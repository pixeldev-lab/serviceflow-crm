import { JOB_PHOTO_ADD_ERROR_MESSAGES } from '@shared/constants';

import type { PhotoStoreErrorType } from './types';

export const DATABASE_NAME = 'serviceflow';
export const DATABASE_VERSION = 1;
export const STORE_NAME = 'job-photos';

export const INDEXES = {
  id: 'id',
  workspace: 'workspaceKey',
  job: 'workspaceKey-jobId',
} as const;

export const PHOTO_STORE_ERROR_MESSAGES: Record<PhotoStoreErrorType, string> = {
  unavailable: 'This browser did not let the demo save the photo. Try a regular window.',
  quota: 'This browser has no space left for the photo. Free some space and try again.',
  job_full: JOB_PHOTO_ADD_ERROR_MESSAGES.job_full,
  workspace_full: JOB_PHOTO_ADD_ERROR_MESSAGES.workspace_full,
};
