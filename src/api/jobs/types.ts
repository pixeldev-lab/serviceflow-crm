import type { JobInputType, JobsListQueryType } from '@shared/schemas';
import type { JobStatusType } from '@shared/types';

/** List filters without pagination, for the infinite (mobile) list. */
export type JobsFiltersType = Omit<JobsListQueryType, 'page' | 'pageSize'>;

export interface SaveJobVariablesInterface {
  /** Absent when creating a job. */
  jobId?: string;
  input: JobInputType;
}

export interface ChangeJobStatusVariablesInterface {
  jobId: string;
  status: JobStatusType;
}
