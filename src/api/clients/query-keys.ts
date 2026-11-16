import type { ClientsListQueryType } from '@shared/schemas';

import type { ClientsFiltersType } from './types';

export const clientsQueryKeys = {
  all: ['clients'] as const,
  lists: () => [...clientsQueryKeys.all, 'list'] as const,
  list: (params: ClientsListQueryType) => [...clientsQueryKeys.lists(), params] as const,
  infiniteList: (filters: ClientsFiltersType) =>
    [...clientsQueryKeys.lists(), 'infinite', filters] as const,
  tags: () => [...clientsQueryKeys.all, 'tags'] as const,
  detail: (clientId: string) => [...clientsQueryKeys.all, 'detail', clientId] as const,
};
