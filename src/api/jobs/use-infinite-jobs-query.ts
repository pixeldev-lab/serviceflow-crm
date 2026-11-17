import { useInfiniteQuery } from '@tanstack/react-query';

import { INFINITE_PAGE_SIZE } from './constants';
import { fetchJobs } from './jobs-api';
import { jobsQueryKeys } from './query-keys';
import type { JobsFiltersType } from './types';

/** List loaded in batches while scrolling (mobile). */
export const useInfiniteJobsQuery = (filters: JobsFiltersType, isEnabled = true) =>
  useInfiniteQuery({
    queryKey: jobsQueryKeys.infiniteList(filters),
    queryFn: ({ pageParam, signal }) =>
      fetchJobs({ ...filters, page: pageParam, pageSize: INFINITE_PAGE_SIZE }, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page * lastPage.pageSize < lastPage.total ? lastPage.page + 1 : undefined,
    enabled: isEnabled,
  });
