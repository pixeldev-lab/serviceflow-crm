import { useMutation, useQueryClient } from '@tanstack/react-query';

import { invalidateJobRelatedQueries } from './helpers';
import { createJob, updateJob } from './jobs-api';
import { jobsQueryKeys } from './query-keys';
import type { SaveJobVariablesInterface } from './types';

export const useSaveJobMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ jobId, input }: SaveJobVariablesInterface) =>
      jobId ? updateJob(jobId, input) : createJob(input),
    onSuccess: async (details) => {
      queryClient.setQueryData(jobsQueryKeys.detail(details.job.id), details);
      await invalidateJobRelatedQueries(queryClient);
    },
  });
};
