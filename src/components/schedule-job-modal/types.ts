import type { JobListItemInterface } from '@shared/types';

import type { ScheduleJobInterface } from '@/hooks';

export type GetFocusTargetIdType = (jobId: string) => string;

export interface ScheduleJobModalPropsInterface {
  /** State from `useScheduleJob`. */
  scheduleJob: ScheduleJobInterface;
  /** Id of the element that takes the focus after the dialog; the job's status control by default. */
  getFocusTargetId?: GetFocusTargetIdType;
  /** Called when the job starts moving to its new status. */
  onScheduled?: (job: JobListItemInterface) => void;
}
