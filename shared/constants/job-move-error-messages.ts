import type { JobMoveErrorType } from '../types/index.ts';

/** Why a move is refused; shown by the API and by the schedule before the request. */
export const JOB_MOVE_ERROR_MESSAGES: Record<JobMoveErrorType, string> = {
  locked: 'Completed and cancelled jobs cannot be moved.',
  needs_crew: 'Scheduled and in-progress jobs need a crew. Choose a crew instead of Unassigned.',
};
