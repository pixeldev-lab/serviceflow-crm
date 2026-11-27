import { z } from 'zod';

import { JOB_INVOICE_FILTERS, JOB_PRIORITIES, JOB_STATUSES } from '../constants/index.ts';
import {
  csvIdsSchema,
  csvListSchema,
  dateSchema,
  paginationQuerySchema,
  searchSchema,
  sortOrderSchema,
} from './common.ts';

export const JOBS_SORT_FIELDS = [
  'openFirst',
  'scheduledDate',
  'number',
  'clientName',
  'status',
  'priority',
  'totalCents',
] as const;

/** Pseudo crew id for jobs without a crew. */
export const UNASSIGNED_CREW_ID = 'unassigned';

export const jobsListQuerySchema = paginationQuerySchema.extend({
  search: searchSchema,
  status: csvListSchema(JOB_STATUSES),
  priority: csvListSchema(JOB_PRIORITIES),
  crewId: csvIdsSchema,
  dateFrom: dateSchema,
  dateTo: dateSchema,
  invoice: z.enum(JOB_INVOICE_FILTERS).optional().catch(undefined),
  /** `openFirst` (open jobs by date, then the latest finished ones) has no direction. */
  sortBy: z.enum(JOBS_SORT_FIELDS).catch('openFirst'),
  sortOrder: sortOrderSchema('desc'),
});

export type JobsListQueryType = z.infer<typeof jobsListQuerySchema>;
