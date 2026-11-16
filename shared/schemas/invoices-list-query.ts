import { z } from 'zod';

import { INVOICE_DISPLAY_STATUSES } from '../constants/index.ts';
import { csvListSchema, paginationQuerySchema, searchSchema, sortOrderSchema } from './common.ts';

export const INVOICES_SORT_FIELDS = ['issueDate', 'dueDate', 'number', 'totalCents'] as const;

export const invoicesListQuerySchema = paginationQuerySchema.extend({
  search: searchSchema,
  status: csvListSchema(INVOICE_DISPLAY_STATUSES),
  sortBy: z.enum(INVOICES_SORT_FIELDS).catch('issueDate'),
  sortOrder: sortOrderSchema('desc'),
});

export type InvoicesListQueryType = z.infer<typeof invoicesListQuerySchema>;
