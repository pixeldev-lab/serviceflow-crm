import { useIsMutating } from '@tanstack/react-query';

import { CHANGE_JOB_STATUS_MUTATION_KEY } from './constants';
import type { ChangeJobStatusVariablesInterface } from './types';

/**
 * True while a status change of this job is being saved, including the refetch after it. The
 * new status already shows optimistically, but the server may not have applied it yet.
 */
export const useIsJobStatusChanging = (jobId: string): boolean =>
  useIsMutating({
    mutationKey: CHANGE_JOB_STATUS_MUTATION_KEY,
    predicate: (mutation) =>
      // Every mutation under this key is a status change, so the variables have this shape.
      (mutation.state.variables as ChangeJobStatusVariablesInterface | undefined)?.jobId === jobId,
  }) > 0;
