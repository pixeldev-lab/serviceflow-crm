import type { InvoicesListQueryType } from '@shared/schemas';

import type { InvoicesFiltersType } from '@/api';

export const toInvoicesFilters = (params: InvoicesListQueryType): InvoicesFiltersType => ({
  search: params.search,
  status: params.status,
  sortBy: params.sortBy,
  sortOrder: params.sortOrder,
});
