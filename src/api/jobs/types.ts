import type { JobInputType, JobsListQueryType } from '@shared/schemas';
import type {
  CrewInterface,
  JobDetailsInterface,
  JobListItemInterface,
  JobStatusType,
} from '@shared/types';

/** List filters without pagination, for the infinite (mobile) list. */
export type JobsFiltersType = Omit<JobsListQueryType, 'page' | 'pageSize'>;

/** Board filters: the columns set the status and the order. */
export type JobsBoardFiltersType = Omit<
  JobsFiltersType,
  'status' | 'invoice' | 'sortBy' | 'sortOrder'
>;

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

export interface DeleteJobPhotoVariablesInterface {
  jobId: string;
  photoId: string;
}

/** One job as each kind of cached view shows it; a view without the job has none. */
export interface JobSnapshotInterface {
  details: JobDetailsInterface | undefined;
  listItem: JobListItemInterface | undefined;
  scheduleItem: JobListItemInterface | undefined;
  todayItem: JobListItemInterface | undefined;
}
