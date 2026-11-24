import type { JobsListQueryType } from '@shared/schemas';

import type { JobsPanelFilterKeyType } from '../../types';

/** Chosen values of these filters, as the phone chips count them: a date range is one. */
export const countActiveFilters = (
  params: JobsListQueryType,
  filters: JobsPanelFilterKeyType[],
): number => {
  const counts: Record<JobsPanelFilterKeyType, number> = {
    crew: params.crewId.length,
    priority: params.priority.length,
    dates: params.dateFrom || params.dateTo ? 1 : 0,
  };

  return filters.reduce((total, filter) => total + counts[filter], 0);
};

export const getResetPatch = (filters: JobsPanelFilterKeyType[]): Partial<JobsListQueryType> => ({
  ...(filters.includes('crew') && { crewId: [] }),
  ...(filters.includes('priority') && { priority: [] }),
  ...(filters.includes('dates') && { dateFrom: undefined, dateTo: undefined }),
});
