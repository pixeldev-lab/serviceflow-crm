import { useMutation, useQueryClient } from '@tanstack/react-query';

import { dashboardQueryKeys } from '../dashboard';
import { scheduleQueryKeys } from '../schedule';
import { MOVE_JOB_MUTATION_KEY } from './constants';
import {
  invalidateAfterJobChange,
  moveJobInDashboard,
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
 * cached week, list, the details and the dashboard's today list), and everything rolls back if the server refuses it.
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
        queryClient.cancelQueries({ queryKey: dashboardQueryKeys.all }),
      ]);
      const snapshot = [
        ...queryClient.getQueriesData({ queryKey: jobsQueryKeys.all }),
        ...queryClient.getQueriesData({ queryKey: scheduleQueryKeys.all }),
        ...queryClient.getQueriesData({ queryKey: dashboardQueryKeys.all }),
      ];
      const movedJob = toMovedJob(job, scheduledDate, crew);

      moveJobInSchedule(queryClient, movedJob);
      moveJobInLists(queryClient, movedJob);
      moveJobInDetails(queryClient, movedJob, crew);
      moveJobInDashboard(queryClient, movedJob);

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
    onSettled: () => invalidateAfterJobChange(queryClient),
  });
};
