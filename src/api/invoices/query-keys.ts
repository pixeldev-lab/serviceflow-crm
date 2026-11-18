import type { InvoicesListQueryType } from '@shared/schemas';

import type { InvoicesFiltersType } from './types';

export const invoicesQueryKeys = {
  all: ['invoices'] as const,
  lists: () => [...invoicesQueryKeys.all, 'list'] as const,
  list: (params: InvoicesListQueryType) => [...invoicesQueryKeys.lists(), params] as const,
  infiniteList: (filters: InvoicesFiltersType) =>
    [...invoicesQueryKeys.lists(), 'infinite', filters] as const,
  summary: () => [...invoicesQueryKeys.all, 'summary'] as const,
  detail: (invoiceId: string) => [...invoicesQueryKeys.all, 'detail', invoiceId] as const,
};
