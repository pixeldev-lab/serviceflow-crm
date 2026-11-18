import { useMutation, useQueryClient } from '@tanstack/react-query';

import { scheduleQueryKeys } from '../schedule';
import {
  invalidateJobRelatedQueries,
  setStatusInDetails,
  setStatusInLists,
  setStatusInSchedule,
} from './helpers';
import { changeJobStatus } from './jobs-api';
import { jobsQueryKeys } from './query-keys';
import type { ChangeJobStatusVariablesInterface } from './types';

/**
 * Optimistic status change: the new status shows right away in details, lists and the schedule,
 * and every cached view rolls back if the server refuses it.
 */
export const useChangeJobStatusMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ jobId, status }: ChangeJobStatusVariablesInterface) =>
      changeJobStatus(jobId, status),
    onMutate: async ({ jobId, status }) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: jobsQueryKeys.all }),
        queryClient.cancelQueries({ queryKey: scheduleQueryKeys.all }),
      ]);
      const snapshot = [
        ...queryClient.getQueriesData({ queryKey: jobsQueryKeys.all }),
        ...queryClient.getQueriesData({ queryKey: scheduleQueryKeys.all }),
      ];

      setStatusInDetails(queryClient, jobId, status);
      setStatusInLists(queryClient, jobId, status);
      setStatusInSchedule(queryClient, jobId, status);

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
    onSettled: () => invalidateJobRelatedQueries(queryClient),
  });
};
