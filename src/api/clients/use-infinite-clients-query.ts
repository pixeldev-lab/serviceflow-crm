import { useInfiniteQuery } from '@tanstack/react-query';

import { fetchClients } from './clients-api';
import { INFINITE_PAGE_SIZE } from './constants';
import { clientsQueryKeys } from './query-keys';
import type { ClientsFiltersType } from './types';

/** List loaded in batches while scrolling (mobile). */
export const useInfiniteClientsQuery = (filters: ClientsFiltersType, isEnabled = true) =>
  useInfiniteQuery({
    queryKey: clientsQueryKeys.infiniteList(filters),
    queryFn: ({ pageParam, signal }) =>
      fetchClients({ ...filters, page: pageParam, pageSize: INFINITE_PAGE_SIZE }, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page * lastPage.pageSize < lastPage.total ? lastPage.page + 1 : undefined,
    enabled: isEnabled,
  });
