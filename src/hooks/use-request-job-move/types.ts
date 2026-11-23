import type { MoveJobVariablesInterface } from '@/api';

/**
 * Starts a move unless the user declines an overlap; resolves whether it started. With
 * `isConfirmed` a toast says where the job went.
 */
export type RequestJobMoveType = (
  variables: MoveJobVariablesInterface,
  isConfirmed: boolean,
) => Promise<boolean>;
