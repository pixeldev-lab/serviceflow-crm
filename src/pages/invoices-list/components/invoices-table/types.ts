import type { InvoicesListQueryType } from '@shared/schemas';
import type { InvoiceListItemInterface } from '@shared/types';

import type { SetListParamsType } from '@/hooks';

export interface InvoicesTablePropsInterface {
  invoices: InvoiceListItemInterface[];
  total: number;
  params: InvoicesListQueryType;
  setParams: SetListParamsType<InvoicesListQueryType>;
  onPageChange: (page: number, pageSize: number) => void;
  isFetching: boolean;
}
