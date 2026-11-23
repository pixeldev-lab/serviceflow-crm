import type { InvoicesListQueryType } from '@shared/schemas';
import type { InvoiceListItemInterface } from '@shared/types';

import type { SetListParamsType } from '@/hooks';

export interface InvoicesFiltersPropsInterface {
  params: InvoicesListQueryType;
  setParams: SetListParamsType<InvoicesListQueryType>;
}

export type PayInvoiceHandlerType = (invoice: InvoiceListItemInterface) => void;

export interface SortOptionInterface {
  key: string;
  label: string;
  sortBy: InvoicesListQueryType['sortBy'];
  sortOrder: InvoicesListQueryType['sortOrder'];
}

export interface PaidDatesInterface {
  paidFrom?: string | undefined;
  paidTo?: string | undefined;
}

/** `today` is a UTC date, like every date of the demo. */
export type GetPaidDatesType = (today: string) => PaidDatesInterface;

export type PaidPresetKeyType = 'this-month' | 'last-month' | 'last-30';

export interface PaidPresetInterface {
  key: PaidPresetKeyType;
  label: string;
  getDates: GetPaidDatesType;
}

export type InvoicesFilterPatchType = Partial<
  Pick<InvoicesListQueryType, 'status' | 'paidFrom' | 'paidTo'>
>;
