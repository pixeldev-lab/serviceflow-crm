import { z } from 'zod';

import { JOB_PRIORITIES, JOB_STATUSES } from '../constants/index.ts';
import { isValidDate } from '../helpers/index.ts';

export const JOB_LIMITS = {
  maxLineItems: 10,
  maxNotesLength: 1000,
  minDurationMinutes: 15,
  maxDurationMinutes: 600,
  durationStepMinutes: 15,
  maxBulkJobs: 100,
} as const;

const idSchema = z.string().regex(/^[\w-]{1,64}$/, 'Choose a valid option');

/**
 * Quantity comes from a text input: empty means missing, "1.5" is a number,
 * anything else stays text so the number check reports it.
 */
const toQuantityValue = (value: unknown): unknown => {
  if (value === null || value === undefined) {
    return undefined;
  }

  if (typeof value !== 'string') {
    return value;
  }

  const trimmed = value.trim();

  if (trimmed === '') {
    return undefined;
  }

  return /^\d+(\.\d+)?$/.test(trimmed) ? Number(trimmed) : trimmed;
};

export const lineItemInputSchema = z.object({
  serviceId: idSchema,
  quantity: z.preprocess(
    toQuantityValue,
    z
      .number({
        error: (issue) =>
          issue.input === undefined ? 'Enter a quantity' : 'Use a number, e.g. 2 or 1.5',
      })
      .positive('Quantity must be more than 0')
      .max(1000, 'Quantity must be at most 1,000')
      .multipleOf(0.5, 'Use whole or half units, e.g. 1.5'),
  ),
});

/** Field-level rules; also used by the job form for inline validation. */
export const jobInputBaseSchema = z.object({
  clientId: idSchema,
  propertyId: idSchema,
  crewId: idSchema.nullable(),
  title: z
    .string()
    .trim()
    .min(2, 'Enter a title (at least 2 characters)')
    .max(80, 'Use up to 80 characters'),
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date'),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Choose a start time'),
  durationMinutes: z
    .number({ error: 'Choose a duration' })
    .int()
    .min(JOB_LIMITS.minDurationMinutes, 'Duration must be at least 15 minutes')
    .max(JOB_LIMITS.maxDurationMinutes, 'Duration must be at most 10 hours')
    .multipleOf(JOB_LIMITS.durationStepMinutes, 'Use 15-minute steps'),
  priority: z.enum(JOB_PRIORITIES),
  lineItems: z
    .array(lineItemInputSchema)
    .min(1, 'Add at least one service')
    .max(JOB_LIMITS.maxLineItems, `Add up to ${JOB_LIMITS.maxLineItems} services`),
  notes: z
    .string()
    .trim()
    .max(JOB_LIMITS.maxNotesLength, `Use up to ${JOB_LIMITS.maxNotesLength} characters`),
  /** Save even if the crew has other jobs at this time (after the user confirmed it). */
  allowOverlap: z.boolean().optional(),
});

export const jobInputSchema = jobInputBaseSchema.superRefine((job, context) => {
  const serviceIds = job.lineItems.map((item) => item.serviceId);

  serviceIds.forEach((serviceId, index) => {
    if (serviceIds.indexOf(serviceId) !== index) {
      context.addIssue({
        code: 'custom',
        path: ['lineItems', index, 'serviceId'],
        message: 'This service is already in the list',
      });
    }
  });
});

export const jobStatusInputSchema = z.object({
  status: z.enum(JOB_STATUSES),
});

/** Moving a job on the schedule: a new day and crew; the start time is kept. */
export const jobScheduleInputSchema = z.object({
  scheduledDate: z.string().refine(isValidDate, 'Choose a date'),
  crewId: idSchema.nullable(),
  /** Move even if the crew has other jobs at this time (after the user confirmed it). */
  allowOverlap: z.boolean().optional(),
});

const jobIdsSchema = z
  .array(idSchema)
  .min(1, 'Select at least one job')
  .max(JOB_LIMITS.maxBulkJobs, `Select up to ${JOB_LIMITS.maxBulkJobs} jobs`)
  .transform((ids) => [...new Set(ids)]);

export const jobsBulkInputSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('assign_crew'), jobIds: jobIdsSchema, crewId: idSchema.nullable() }),
  z.object({
    action: z.literal('change_status'),
    jobIds: jobIdsSchema,
    status: z.enum(JOB_STATUSES),
  }),
]);

export type LineItemInputType = z.infer<typeof lineItemInputSchema>;
export type JobInputType = z.infer<typeof jobInputSchema>;
export type JobStatusInputType = z.infer<typeof jobStatusInputSchema>;
export type JobScheduleInputType = z.infer<typeof jobScheduleInputSchema>;
export type JobsBulkInputType = z.infer<typeof jobsBulkInputSchema>;
