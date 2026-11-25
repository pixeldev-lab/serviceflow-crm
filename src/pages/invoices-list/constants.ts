import { INVOICE_DISPLAY_STATUSES, PAID_RECENTLY_DAYS } from '@shared/constants';
import { addDays, addMonths, getMonthStart } from '@shared/helpers';

import { INVOICE_STATUS_LABELS } from '@/constants';

import type { PaidDatesInterface, PaidPresetInterface, SortOptionInterface } from './types';

export const STATUS_OPTIONS = INVOICE_DISPLAY_STATUSES.map((status) => ({
  value: status,
  label: INVOICE_STATUS_LABELS[status],
}));

/** Sorting on mobile, where there are no column headers to click. */
export const SORT_OPTIONS: SortOptionInterface[] = [
  { key: 'unpaid-first', label: 'Unpaid first', sortBy: 'unpaidFirst', sortOrder: 'desc' },
  { key: 'issueDate-desc', label: 'Newest first', sortBy: 'issueDate', sortOrder: 'desc' },
  { key: 'dueDate-asc', label: 'Due soonest', sortBy: 'dueDate', sortOrder: 'asc' },
  { key: 'totalCents-desc', label: 'Highest total', sortBy: 'totalCents', sortOrder: 'desc' },
];

export const NO_PAID_DATES: PaidDatesInterface = { paidFrom: undefined, paidTo: undefined };

/** One-tap payment date ranges of the filter sheet and panel. */
export const PAID_PRESETS: PaidPresetInterface[] = [
  {
    key: 'this-month',
    label: 'This month',
    getDates: (today) => ({ paidFrom: getMonthStart(today), paidTo: today }),
  },
  {
    key: 'last-month',
    label: 'Last month',
    getDates: (today) => ({
      paidFrom: addMonths(today, -1),
      paidTo: addDays(getMonthStart(today), -1),
    }),
  },
  {
    key: 'last-30',
    label: `Last ${PAID_RECENTLY_DAYS} days`,
    getDates: (today) => ({ paidFrom: addDays(today, 1 - PAID_RECENTLY_DAYS), paidTo: today }),
  },
];

/** Must match the fields the API searches. */
export const SEARCH_DESCRIPTION = 'Search by invoice number, client or job number';
