import { useQuery } from '@tanstack/react-query';

import { fetchJob } from './jobs-api';
import { jobsQueryKeys } from './query-keys';

export const useJobQuery = (jobId: string | undefined) =>
  useQuery({
    queryKey: jobsQueryKeys.detail(jobId ?? ''),
    queryFn: ({ signal }) => fetchJob(jobId ?? '', signal),
    enabled: Boolean(jobId),
  });
