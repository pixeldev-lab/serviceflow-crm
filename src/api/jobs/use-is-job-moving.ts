import { useIsMutating } from '@tanstack/react-query';

import { MOVE_JOB_MUTATION_KEY } from './constants';
import type { MoveJobVariablesInterface } from './types';

/**
 * True while a move of this job to a crew and day is being saved, including the refetch after it.
 * A new job already shows as scheduled, but the server may not have applied it yet.
 */
export const useIsJobMoving = (jobId: string): boolean =>
  useIsMutating({
    mutationKey: MOVE_JOB_MUTATION_KEY,
    predicate: (mutation) =>
      // Every mutation under this key is a move, so the variables have this shape.
      (mutation.state.variables as MoveJobVariablesInterface | undefined)?.job.id === jobId,
  }) > 0;
