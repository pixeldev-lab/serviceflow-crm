import { z } from 'zod';

import { INVOICE_DISPLAY_STATUSES } from '../constants/index.ts';
import {
  csvListSchema,
  dateSchema,
  paginationQuerySchema,
  searchSchema,
  sortOrderSchema,
} from './common.ts';

export const INVOICES_SORT_FIELDS = [
  'unpaidFirst',
  'issueDate',
  'dueDate',
  'number',
  'totalCents',
] as const;

export const invoicesListQuerySchema = paginationQuerySchema.extend({
  search: searchSchema,
  status: csvListSchema(INVOICE_DISPLAY_STATUSES),
  /** Payment date range, both ends included; only paid invoices have a payment date. */
  paidFrom: dateSchema,
  paidTo: dateSchema,
  /** `unpaidFirst` (unpaid by due date, drafts, then the latest payments) has no direction. */
  sortBy: z.enum(INVOICES_SORT_FIELDS).catch('unpaidFirst'),
  sortOrder: sortOrderSchema('desc'),
});

export type InvoicesListQueryType = z.infer<typeof invoicesListQuerySchema>;
