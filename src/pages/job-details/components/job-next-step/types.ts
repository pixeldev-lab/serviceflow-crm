import type { JobInterface, JobStatusType } from '@shared/types';

export interface JobNextStepPropsInterface {
  job: JobInterface;
}

export interface NextStepInterface {
  status: JobStatusType;
  label: string;
}
