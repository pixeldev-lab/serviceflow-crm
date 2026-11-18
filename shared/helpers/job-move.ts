import { JOB_LOCKED_STATUSES, JOB_STATUSES_WITH_CREW } from '../constants/index.ts';
import type { JobStatusType } from '../types/index.ts';

export type JobMoveErrorType = 'locked' | 'needs_crew';

/** Why a job cannot be moved to this crew (null = unassigned), or null when it can. */
export const getJobMoveError = (
  status: JobStatusType,
  crewId: string | null,
): JobMoveErrorType | null => {
  if (JOB_LOCKED_STATUSES.includes(status)) {
    return 'locked';
  }

  return JOB_STATUSES_WITH_CREW.includes(status) && !crewId ? 'needs_crew' : null;
};

/** A new job moved onto a crew becomes scheduled; every other status stays. */
export const getMovedJobStatus = (status: JobStatusType, crewId: string | null): JobStatusType =>
  status === 'new' && crewId ? 'scheduled' : status;
