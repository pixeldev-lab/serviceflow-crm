import type { ServicesListQueryType } from '@shared/schemas';

export const servicesQueryKeys = {
  all: ['services'] as const,
  list: (params: ServicesListQueryType) => [...servicesQueryKeys.all, 'list', params] as const,
};
