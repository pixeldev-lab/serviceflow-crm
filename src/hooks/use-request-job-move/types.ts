import type { MoveJobVariablesInterface } from '@/api';

/**
 * Starts a move unless the user declines an overlap; resolves whether it started. With
 * `isConfirmed` a toast says where the job went. `onFinish` runs when the move is saved, refused
 * or declined after the server found an overlap.
 */
export type RequestJobMoveType = (
  variables: MoveJobVariablesInterface,
  isConfirmed: boolean,
  onFinish?: VoidFunction,
) => Promise<boolean>;
