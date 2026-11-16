import type { ClientsListQueryType } from '@shared/schemas';
import type { ClientListItemInterface } from '@shared/types';

import type { SetListParamsType } from '@/hooks';

export interface ClientsTablePropsInterface {
  clients: ClientListItemInterface[];
  total: number;
  params: ClientsListQueryType;
  setParams: SetListParamsType<ClientsListQueryType>;
  onPageChange: (page: number, pageSize: number) => void;
  isFetching: boolean;
}
