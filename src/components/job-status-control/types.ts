import type { JobStatusType } from '@shared/types';

export interface JobStatusControlPropsInterface {
  jobId: string;
  status: JobStatusType;
  hasCrew: boolean;
}
