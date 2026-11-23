import type { JobInterface, JobStatusType } from '@shared/types';

export interface JobNextStepPropsInterface {
  job: JobInterface;
  /** Called instead of changing the status when the step needs a crew the job does not have. */
  onScheduleRequest: VoidFunction;
}

export interface NextStepInterface {
  status: JobStatusType;
  label: string;
}
