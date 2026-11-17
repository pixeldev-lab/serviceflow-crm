import type { JobsListQueryType } from '@shared/schemas';
import type { JobListItemInterface } from '@shared/types';
import type { TableColumnsType } from 'antd';
import type { SorterResult } from 'antd/es/table/interface';

import { SORTABLE_COLUMNS } from './constants';

type SortFieldType = JobsListQueryType['sortBy'];

const isSortField = (key: unknown): key is SortFieldType =>
  Object.values<unknown>(SORTABLE_COLUMNS).includes(key);

const toAntOrder = (params: JobsListQueryType) =>
  params.sortOrder === 'asc' ? ('ascend' as const) : ('descend' as const);

export const withSortOrder = (
  columns: TableColumnsType<JobListItemInterface>,
  params: JobsListQueryType,
): TableColumnsType<JobListItemInterface> =>
  columns.map((column) =>
    column.sorter
      ? { ...column, sortOrder: column.key === params.sortBy ? toAntOrder(params) : null }
      : column,
  );

/** Table sorter → URL sort; clearing the sort returns to the default (latest date first). */
export const toSortParams = (
  sorter: SorterResult<JobListItemInterface> | SorterResult<JobListItemInterface>[],
): Pick<JobsListQueryType, 'sortBy' | 'sortOrder'> => {
  const activeSorter = Array.isArray(sorter) ? sorter[0] : sorter;

  if (!activeSorter?.order || !isSortField(activeSorter.columnKey)) {
    return { sortBy: 'scheduledDate', sortOrder: 'desc' };
  }

  return {
    sortBy: activeSorter.columnKey,
    sortOrder: activeSorter.order === 'ascend' ? 'asc' : 'desc',
  };
};
