import type { InvoicesListQueryType } from '@shared/schemas';

import type { SetListParamsType } from '@/hooks';

export interface InvoicesFiltersPropsInterface {
  params: InvoicesListQueryType;
  setParams: SetListParamsType<InvoicesListQueryType>;
}

export interface SortOptionInterface {
  key: string;
  label: string;
  sortBy: InvoicesListQueryType['sortBy'];
  sortOrder: InvoicesListQueryType['sortOrder'];
}
