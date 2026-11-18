import type { InvoicesListQueryType } from '@shared/schemas';

import { SORT_OPTIONS } from '../../constants';

export const getSortKey = (params: InvoicesListQueryType): string =>
  SORT_OPTIONS.find(
    (option) => option.sortBy === params.sortBy && option.sortOrder === params.sortOrder,
  )?.key ?? 'issueDate-desc';
