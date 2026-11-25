/** Id prefix of added photos. */
export const ADDED_PHOTO_ID_PREFIX = 'pho_';

export const DATABASE_NAME = 'serviceflow';
export const DATABASE_VERSION = 1;
export const STORE_NAME = 'job-photos';

export const INDEXES = {
  id: 'id',
  workspace: 'workspaceKey',
  job: 'workspaceKey-jobId',
} as const;
