import type { JobStatusType } from '@shared/types';

/** Semantic tag colours: they come from the theme's status tokens, so contrast is controlled. */
export const JOB_STATUS_COLORS: Record<JobStatusType, string> = {
  new: 'default',
  scheduled: 'processing',
  in_progress: 'warning',
  completed: 'success',
  cancelled: 'error',
};
