import type { JobStatusType } from '@shared/types';
import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';

import { BOARD_SORT_ORDERS, INFINITE_PAGE_SIZE } from './constants';
import { fetchJobs } from './jobs-api';
import { jobsQueryKeys } from './query-keys';
import type { JobsBoardFiltersType } from './types';

const useJobsBoardColumnQuery = (filters: JobsBoardFiltersType, status: JobStatusType) =>
  useInfiniteQuery({
    queryKey: jobsQueryKeys.boardColumn(filters, status),
    queryFn: ({ pageParam, signal }) =>
      fetchJobs(
        {
          ...filters,
          status: [status],
          sortBy: 'scheduledDate',
          sortOrder: BOARD_SORT_ORDERS[status],
          page: pageParam,
          pageSize: INFINITE_PAGE_SIZE,
        },
        signal,
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page * lastPage.pageSize < lastPage.total ? lastPage.page + 1 : undefined,
    placeholderData: keepPreviousData,
  });

/** One query per status column, each loaded in batches while its column scrolls. */
export const useJobsBoardQuery = (
  filters: JobsBoardFiltersType,
): Record<JobStatusType, ReturnType<typeof useJobsBoardColumnQuery>> => ({
  new: useJobsBoardColumnQuery(filters, 'new'),
  scheduled: useJobsBoardColumnQuery(filters, 'scheduled'),
  in_progress: useJobsBoardColumnQuery(filters, 'in_progress'),
  completed: useJobsBoardColumnQuery(filters, 'completed'),
  cancelled: useJobsBoardColumnQuery(filters, 'cancelled'),
});
