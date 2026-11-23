import type { JobInputType, JobsListQueryType } from '@shared/schemas';
import type {
  CrewInterface,
  JobListItemInterface,
  JobPhotoGroupType,
  JobStatusType,
} from '@shared/types';

/** List filters without pagination, for the infinite (mobile) list. */
export type JobsFiltersType = Omit<JobsListQueryType, 'page' | 'pageSize'>;

/** Board filters: the columns set the status and the order. */
export type JobsBoardFiltersType = Omit<JobsFiltersType, 'status' | 'sortBy' | 'sortOrder'>;

export interface SaveJobVariablesInterface {
  /** Absent when creating a job. */
  jobId?: string;
  input: JobInputType;
}

export interface ChangeJobStatusVariablesInterface {
  jobId: string;
  status: JobStatusType;
}

export interface MoveJobVariablesInterface {
  job: JobListItemInterface;
  scheduledDate: string;
  /** Null moves the job to Unassigned. */
  crew: CrewInterface | null;
  /** Move even if the crew has other jobs at this time (the user confirmed it). */
  allowOverlap?: boolean;
}

/** Files prepared in the browser for `POST /api/jobs/:id/photos`. */
export interface JobPhotoUploadInterface {
  group: JobPhotoGroupType;
  photo: Blob;
  thumb: Blob;
}

export interface DeleteJobPhotoVariablesInterface {
  jobId: string;
  photoId: string;
}
