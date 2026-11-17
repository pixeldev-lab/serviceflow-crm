import type { JobStatusType } from '@shared/types';

/** Timeline dot colours, matching the status tags. */
export const TIMELINE_COLORS: Record<JobStatusType, string> = {
  new: 'gray',
  scheduled: 'blue',
  in_progress: 'orange',
  completed: 'green',
  cancelled: 'red',
};
