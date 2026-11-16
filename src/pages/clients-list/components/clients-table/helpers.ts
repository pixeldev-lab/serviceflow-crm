import type { ClientsListQueryType } from '@shared/schemas';
import type { ClientListItemInterface } from '@shared/types';
import type { TableColumnsType } from 'antd';
import type { SorterResult } from 'antd/es/table/interface';

import { SORTABLE_COLUMNS } from './constants';

type SortFieldType = ClientsListQueryType['sortBy'];

const isSortField = (key: unknown): key is SortFieldType =>
  Object.values<unknown>(SORTABLE_COLUMNS).includes(key);

/** Marks the column that matches the URL sort, so the header shows the arrow. */
export const withSortOrder = (
  columns: TableColumnsType<ClientListItemInterface>,
  params: ClientsListQueryType,
): TableColumnsType<ClientListItemInterface> =>
  columns.map((column) =>
    column.sorter
      ? {
          ...column,
          sortOrder:
            column.key === params.sortBy
              ? params.sortOrder === 'asc'
                ? 'ascend'
                : 'descend'
              : null,
        }
      : column,
  );

/** Table sorter → URL sort; clearing the sort returns to the default (name A–Z). */
export const toSortParams = (
  sorter: SorterResult<ClientListItemInterface> | SorterResult<ClientListItemInterface>[],
): Pick<ClientsListQueryType, 'sortBy' | 'sortOrder'> => {
  const activeSorter = Array.isArray(sorter) ? sorter[0] : sorter;

  if (!activeSorter?.order || !isSortField(activeSorter.columnKey)) {
    return { sortBy: 'name', sortOrder: 'asc' };
  }

  return {
    sortBy: activeSorter.columnKey,
    sortOrder: activeSorter.order === 'ascend' ? 'asc' : 'desc',
  };
};
