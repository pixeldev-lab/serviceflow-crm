import { z } from 'zod';

import { SERVICE_CATEGORIES } from '../constants/index.ts';
import { JOB_LIMITS } from './job-input.ts';

export const SERVICE_LIMITS = {
  /** $100,000.00 */
  maxUnitPriceCents: 10_000_000,
  maxDescriptionLength: 300,
} as const;

/** Field-level rules; also used by the service form for inline validation. */
export const serviceInputBaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Enter a name (at least 2 characters)')
    .max(80, 'Use up to 80 characters'),
  category: z.enum(SERVICE_CATEGORIES, { error: 'Choose a category' }),
  description: z
    .string()
    .trim()
    .max(
      SERVICE_LIMITS.maxDescriptionLength,
      `Use up to ${SERVICE_LIMITS.maxDescriptionLength} characters`,
    ),
  unit: z.string().trim().min(1, 'Enter a unit, e.g. visit').max(20, 'Use up to 20 characters'),
  unitPriceCents: z
    .number({ error: 'Enter a price' })
    .int()
    .min(0, 'Price cannot be negative')
    .max(SERVICE_LIMITS.maxUnitPriceCents, 'Price must be at most $100,000'),
  durationMinutes: z
    .number({ error: 'Choose a duration' })
    .int()
    .min(JOB_LIMITS.minDurationMinutes, 'Duration must be at least 15 minutes')
    .max(JOB_LIMITS.maxDurationMinutes, 'Duration must be at most 10 hours')
    .multipleOf(JOB_LIMITS.durationStepMinutes, 'Use 15-minute steps'),
  isActive: z.boolean(),
});

export const serviceInputSchema = serviceInputBaseSchema;

/**
 * Price typed in dollars ("65", "1,250.50", "$65") → cents. Anything that is not an amount with
 * up to two decimals stays text, so the number check reports it.
 */
export const priceTextSchema = z.preprocess(
  (value) => {
    if (typeof value !== 'string') {
      return value;
    }

    const trimmed = value.trim().replace(/^\$/, '').replaceAll(',', '');

    if (trimmed === '') {
      return undefined;
    }

    return /^\d+(\.\d{1,2})?$/.test(trimmed) ? Math.round(Number(trimmed) * 100) : trimmed;
  },
  z
    .number({
      error: (issue) => (issue.input === undefined ? 'Enter a price' : 'Use an amount, e.g. 65.00'),
    })
    .int()
    .max(SERVICE_LIMITS.maxUnitPriceCents, 'Price must be at most $100,000'),
);

export type ServiceInputType = z.infer<typeof serviceInputSchema>;
