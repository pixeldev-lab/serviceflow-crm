import type { ClientsListQueryType } from '@shared/schemas';

import { SORT_OPTIONS } from '../../constants';

export const getSortKey = (params: ClientsListQueryType): string =>
  SORT_OPTIONS.find(
    (option) => option.sortBy === params.sortBy && option.sortOrder === params.sortOrder,
  )?.key ?? 'name-asc';
