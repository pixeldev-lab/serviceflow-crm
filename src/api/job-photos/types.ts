import type { JobPhotoGroupType, JobPhotoInterface } from '@shared/types';

import type { NewPhotoInterface } from './photo-store';

/** A photo the visitor added; it lives only in this browser. */
export interface AddedPhotoInterface extends JobPhotoInterface {
  jobId: string;
  group: JobPhotoGroupType;
}

export type AddPhotoVariablesType = Omit<
  NewPhotoInterface,
  'workspaceKey' | 'isWorkspaceCurrent'
> & {
  /** The workspace the photo was picked in: a reset may follow before the photo is ready. */
  workspaceKey: string | null;
};

export type PhotoUrlsType = Pick<JobPhotoInterface, 'src' | 'thumb'>;
