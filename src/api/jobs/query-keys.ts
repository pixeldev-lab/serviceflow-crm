import type { JobsListQueryType } from '@shared/schemas';
import type { JobStatusType } from '@shared/types';

import type { JobsBoardFiltersType, JobsFiltersType } from './types';

export const jobsQueryKeys = {
  all: ['jobs'] as const,
  lists: () => [...jobsQueryKeys.all, 'list'] as const,
  list: (params: JobsListQueryType) => [...jobsQueryKeys.lists(), params] as const,
  infiniteList: (filters: JobsFiltersType) =>
    [...jobsQueryKeys.lists(), 'infinite', filters] as const,
  boards: () => [...jobsQueryKeys.lists(), 'board'] as const,
  boardColumn: (filters: JobsBoardFiltersType, status: JobStatusType) =>
    [...jobsQueryKeys.boards(), filters, status] as const,
  detail: (jobId: string) => [...jobsQueryKeys.all, 'detail', jobId] as const,
};
