import type { ClientsListQueryType } from '@shared/schemas';

import type { ClientsFiltersType } from '@/api';

export const toClientsFilters = (params: ClientsListQueryType): ClientsFiltersType => ({
  search: params.search,
  type: params.type,
  tag: params.tag,
  sortBy: params.sortBy,
  sortOrder: params.sortOrder,
});
