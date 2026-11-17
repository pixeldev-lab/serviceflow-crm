import type { JobStatusType } from '@shared/types';

export const JOB_STATUS_LABELS: Record<JobStatusType, string> = {
  new: 'New',
  scheduled: 'Scheduled',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};
