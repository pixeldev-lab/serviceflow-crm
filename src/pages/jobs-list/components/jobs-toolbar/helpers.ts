import type { JobsListQueryType } from '@shared/schemas';

import type { JobsFilterKeyType } from '../../types';

/** Chosen values of these filters, as the chips count them: a date range is one. */
export const countActiveFilters = (
  params: JobsListQueryType,
  filters: JobsFilterKeyType[],
): number => {
  const counts: Record<JobsFilterKeyType, number> = {
    status: params.status.length,
    crew: params.crewId.length,
    priority: params.priority.length,
    dates: params.dateFrom || params.dateTo ? 1 : 0,
    invoice: params.invoice ? 1 : 0,
  };

  return filters.reduce((total, filter) => total + counts[filter], 0);
};
