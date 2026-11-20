import type { JobInterface, JobStatusType } from '@shared/types';

export interface JobNextStepPropsInterface {
  job: JobInterface;
  /** Id of the visible text that says why the step is disabled. */
  hintId?: string;
}

export interface NextStepInterface {
  status: JobStatusType;
  label: string;
}
