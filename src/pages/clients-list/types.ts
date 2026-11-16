import type { ClientsListQueryType } from '@shared/schemas';

import type { SetListParamsType } from '@/hooks';

export interface ClientsFiltersPropsInterface {
  params: ClientsListQueryType;
  setParams: SetListParamsType<ClientsListQueryType>;
  tags: string[];
}

export interface SortOptionInterface {
  key: string;
  label: string;
  sortBy: ClientsListQueryType['sortBy'];
  sortOrder: ClientsListQueryType['sortOrder'];
}
