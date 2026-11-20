import { useMutation, useQueryClient } from '@tanstack/react-query';

import { scheduleQueryKeys } from '../schedule';
import { MOVE_JOB_MUTATION_KEY } from './constants';
import {
  invalidateJobRelatedQueries,
  moveJobInDetails,
  moveJobInLists,
  moveJobInSchedule,
  toMovedJob,
} from './helpers';
import { moveJob } from './jobs-api';
import { jobsQueryKeys } from './query-keys';
import type { MoveJobVariablesInterface } from './types';

/**
 * Optimistic move to another day and crew: the card jumps to its new cell at once (in every
 * cached week, list and the details), and everything rolls back if the server refuses it.
 */
export const useMoveJobMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: MOVE_JOB_MUTATION_KEY,
    mutationFn: ({ job, scheduledDate, crew, allowOverlap }: MoveJobVariablesInterface) =>
      moveJob(job.id, { scheduledDate, crewId: crew?.id ?? null, allowOverlap }),
    onMutate: async ({ job, scheduledDate, crew }) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: jobsQueryKeys.all }),
        queryClient.cancelQueries({ queryKey: scheduleQueryKeys.all }),
      ]);
      const snapshot = [
        ...queryClient.getQueriesData({ queryKey: jobsQueryKeys.all }),
        ...queryClient.getQueriesData({ queryKey: scheduleQueryKeys.all }),
      ];
      const movedJob = toMovedJob(job, scheduledDate, crew);

      moveJobInSchedule(queryClient, movedJob);
      moveJobInLists(queryClient, movedJob);
      moveJobInDetails(queryClient, movedJob, crew);

      return { snapshot };
    },
    onError: (_error, _variables, context) => {
      context?.snapshot.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSuccess: (details) => {
      queryClient.setQueryData(jobsQueryKeys.detail(details.job.id), details);
    },
    // A refetch while another move is in flight would put that card back for a moment.
    onSettled: () =>
      queryClient.isMutating({ mutationKey: MOVE_JOB_MUTATION_KEY }) === 1
        ? invalidateJobRelatedQueries(queryClient)
        : undefined,
  });
};
