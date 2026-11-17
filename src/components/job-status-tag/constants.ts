import type { JobStatusType } from '@shared/types';

/** Ant Design preset colors; they adapt to the light and dark themes. */
export const JOB_STATUS_COLORS: Record<JobStatusType, string> = {
  new: 'default',
  scheduled: 'cyan',
  in_progress: 'gold',
  completed: 'green',
  cancelled: 'volcano',
};
