import type { CrewInterface, JobListItemInterface } from '@shared/types';

export type ScheduleJobHandlerType = (job: JobListItemInterface) => void;

export interface ScheduleJobInterface {
  /** The new job whose crew and day are being chosen; null while the dialog is closed. */
  schedulingJob: JobListItemInterface | null;
  crews: CrewInterface[];
  requestSchedule: ScheduleJobHandlerType;
  closeSchedule: VoidFunction;
}
