import { JOB_STATUS_TRANSITIONS, JOB_STATUSES_WITH_CREW } from '../constants/index.ts';
import type { JobStatusType } from '../types/index.ts';

export type JobStatusChangeErrorType = 'not_allowed' | 'needs_crew';

/** A status a job cannot leave, so choosing it asks first. */
export const isFinalJobStatus = (status: JobStatusType): boolean =>
  JOB_STATUS_TRANSITIONS[status].length === 0;

/** Why a job cannot move to `next`, or null when it can. */
export const getJobStatusChangeError = (
  current: JobStatusType,
  next: JobStatusType,
  hasCrew: boolean,
): JobStatusChangeErrorType | null => {
  if (!JOB_STATUS_TRANSITIONS[current].includes(next)) {
    return 'not_allowed';
  }

  return JOB_STATUSES_WITH_CREW.includes(next) && !hasCrew ? 'needs_crew' : null;
};
