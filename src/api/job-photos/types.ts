import type { JobPhotoGroupType, JobPhotoInterface } from '@shared/types';

import type { NewPhotoInterface } from './photo-store';

/** A photo the visitor added; it lives only in this browser. */
export interface AddedPhotoInterface extends JobPhotoInterface {
  jobId: string;
  group: JobPhotoGroupType;
}

export type AddPhotoVariablesType = Omit<NewPhotoInterface, 'workspaceKey'>;

export type PhotoUrlsType = Pick<JobPhotoInterface, 'src' | 'thumb'>;
