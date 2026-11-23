import { INVOICE_DISPLAY_STATUSES } from '@shared/constants';

import { INVOICE_STATUS_LABELS } from '@/constants';

import type { SortOptionInterface } from './types';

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
