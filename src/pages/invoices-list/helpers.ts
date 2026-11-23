import type { InvoicesListQueryType } from '@shared/schemas';
import type { InvoiceStatusType } from '@shared/types';

import type { InvoicesFiltersType } from '@/api';

import { NO_PAID_DATES, PAID_PRESETS } from './constants';
import type { InvoicesFilterPatchType, PaidDatesInterface, PaidPresetInterface } from './types';

export const toInvoicesFilters = (params: InvoicesListQueryType): InvoicesFiltersType => ({
  search: params.search,
  status: params.status,
  paidFrom: params.paidFrom,
  paidTo: params.paidTo,
  sortBy: params.sortBy,
  sortOrder: params.sortOrder,
});

/** Payment dates fit only the status Paid: any other choice of statuses clears them. */
export const toStatusPatch = (status: InvoiceStatusType[]): InvoicesFilterPatchType =>
  status.length === 1 && status[0] === 'paid' ? { status } : { status, ...NO_PAID_DATES };

/** Choosing payment dates shows paid invoices; clearing them keeps the status. */
export const toPaidDatesPatch = (dates: PaidDatesInterface): InvoicesFilterPatchType =>
  dates.paidFrom || dates.paidTo ? { ...dates, status: ['paid'] } : NO_PAID_DATES;

export const getActivePaidPreset = (
  params: PaidDatesInterface,
  today: string,
): PaidPresetInterface | undefined =>
  PAID_PRESETS.find((preset) => {
    const dates = preset.getDates(today);

    return dates.paidFrom === params.paidFrom && dates.paidTo === params.paidTo;
  });
