import type { JobsListQueryType } from '@shared/schemas';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchJobs } from './jobs-api';
import { jobsQueryKeys } from './query-keys';

/** Paginated list (desktop); keeps the previous page on screen while the next one loads. */
export const useJobsQuery = (params: JobsListQueryType, isEnabled = true) =>
  useQuery({
    queryKey: jobsQueryKeys.list(params),
    queryFn: ({ signal }) => fetchJobs(params, signal),
    placeholderData: keepPreviousData,
    enabled: isEnabled,
  });
