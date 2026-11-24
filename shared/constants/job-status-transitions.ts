import type { JobStatusType } from '../types/enums.ts';

/** Allowed status changes; the API enforces them and the UI only offers these. */
export const JOB_STATUS_TRANSITIONS: Record<JobStatusType, readonly JobStatusType[]> = {
  new: ['scheduled', 'cancelled'],
  scheduled: ['in_progress', 'new', 'cancelled'],
  in_progress: ['completed', 'scheduled', 'cancelled'],
  completed: [],
  cancelled: ['new'],
};

/** Statuses that need a crew assigned. */
export const JOB_STATUSES_WITH_CREW: readonly JobStatusType[] = ['scheduled', 'in_progress'];

/** Finished jobs cannot be edited. */
export const JOB_LOCKED_STATUSES: readonly JobStatusType[] = ['completed', 'cancelled'];
