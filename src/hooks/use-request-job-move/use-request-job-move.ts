import { useQueryClient } from '@tanstack/react-query';

import {
  getCachedSchedule,
  isScheduleOverlapError,
  type MoveJobVariablesInterface,
  useMoveJobMutation,
} from '@/api';

import { useConfirmScheduleOverlap } from '../use-confirm-schedule-overlap';
import { useToast } from '../use-toast';
import { findMoveOverlaps, getMoveConfirmation, toMoveOverlap } from './helpers';
import type { RequestJobMoveType } from './types';

/** Moves a job to another day and crew, asking first when it overlaps other jobs of the crew. */
export const useRequestJobMove = (): RequestJobMoveType => {
  const toast = useToast();
  const queryClient = useQueryClient();
  const confirmOverlap = useConfirmScheduleOverlap();
  const { mutateAsync } = useMoveJobMutation();

  /**
   * `mutateAsync` reports every move, also when several run at once (per-call `mutate` callbacks
   * fire only for the latest one). An overlap the cache did not know (another week, stale data)
   * comes back as 409 after the rollback: the user is asked then, and the move is sent again
   * with `allowOverlap`.
   */
  const moveJob = (
    variables: MoveJobVariablesInterface,
    isConfirmed: boolean,
    onFinish?: VoidFunction,
  ) => {
    mutateAsync(variables).then(
      () => {
        if (isConfirmed) {
          toast.success(getMoveConfirmation(variables));
        }

        onFinish?.();
      },
      async (error: unknown) => {
        if (!isScheduleOverlapError(error)) {
          toast.error(error);
          onFinish?.();

          return;
        }

        if (await confirmOverlap(toMoveOverlap(variables, error.conflicts))) {
          moveJob({ ...variables, allowOverlap: true }, isConfirmed, onFinish);
        } else {
          onFinish?.();
        }
      },
    );
  };

  return async (variables, isConfirmed, onFinish) => {
    const conflicts = findMoveOverlaps(
      getCachedSchedule(queryClient, variables.scheduledDate),
      variables,
    );

    if (conflicts.length > 0 && !(await confirmOverlap(toMoveOverlap(variables, conflicts)))) {
      return false;
    }

    moveJob(
      conflicts.length > 0 ? { ...variables, allowOverlap: true } : variables,
      isConfirmed,
      onFinish,
    );

    return true;
  };
};
