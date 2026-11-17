import type { JobsListQueryType } from '@shared/schemas';

import type { JobsFiltersType } from './types';

export const jobsQueryKeys = {
  all: ['jobs'] as const,
  lists: () => [...jobsQueryKeys.all, 'list'] as const,
  list: (params: JobsListQueryType) => [...jobsQueryKeys.lists(), params] as const,
  infiniteList: (filters: JobsFiltersType) =>
    [...jobsQueryKeys.lists(), 'infinite', filters] as const,
  detail: (jobId: string) => [...jobsQueryKeys.all, 'detail', jobId] as const,
};
