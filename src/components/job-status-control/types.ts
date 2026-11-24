import type { JobStatusType } from '@shared/types';

export interface JobStatusControlPropsInterface {
  jobId: string;
  jobNumber: number;
  status: JobStatusType;
  hasCrew: boolean;
  /** "Scheduled" was chosen for a job without a crew: the caller asks for the crew and the day. */
  onScheduleRequest: VoidFunction;
  /** Called when a status is chosen (a final one: confirmed), before it is saved. */
  onStatusChange?: (status: JobStatusType) => void;
}
