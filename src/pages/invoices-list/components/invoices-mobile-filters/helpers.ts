import type { InvoicesListQueryType } from '@shared/schemas';

import { SORT_OPTIONS } from '../../constants';

/** Null when the list is sorted by a column that only the table offers. */
export const getSortKey = (params: InvoicesListQueryType): string | null =>
  SORT_OPTIONS.find(
    (option) =>
      option.sortBy === params.sortBy &&
      // "Unpaid first" has no direction, whatever the URL says.
      (option.sortBy === 'unpaidFirst' || option.sortOrder === params.sortOrder),
  )?.key ?? null;
