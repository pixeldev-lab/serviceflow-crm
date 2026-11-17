import { useMutation, useQueryClient } from '@tanstack/react-query';

import { invalidateJobRelatedQueries } from './helpers';
import { bulkUpdateJobs } from './jobs-api';

export const useBulkJobsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: bulkUpdateJobs,
    onSettled: () => invalidateJobRelatedQueries(queryClient),
  });
};
