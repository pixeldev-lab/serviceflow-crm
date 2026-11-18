import { useInfiniteQuery } from '@tanstack/react-query';

import { INFINITE_PAGE_SIZE } from './constants';
import { fetchInvoices } from './invoices-api';
import { invoicesQueryKeys } from './query-keys';
import type { InvoicesFiltersType } from './types';

/** List loaded in batches while scrolling (mobile). */
export const useInfiniteInvoicesQuery = (filters: InvoicesFiltersType, isEnabled = true) =>
  useInfiniteQuery({
    queryKey: invoicesQueryKeys.infiniteList(filters),
    queryFn: ({ pageParam, signal }) =>
      fetchInvoices({ ...filters, page: pageParam, pageSize: INFINITE_PAGE_SIZE }, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page * lastPage.pageSize < lastPage.total ? lastPage.page + 1 : undefined,
    enabled: isEnabled,
  });
