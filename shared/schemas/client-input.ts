import { z } from 'zod';

import { CLIENT_TYPES } from '../constants/index.ts';

export const CLIENT_LIMITS = {
  maxTags: 10,
  maxProperties: 10,
  maxNotesLength: 1000,
} as const;

/**
 * Area comes from a text input: empty means missing, "4,500" is a number,
 * anything else stays text so the number check reports it.
 */
const toAreaValue = (value: unknown): unknown => {
  if (value === null || value === undefined) {
    return undefined;
  }

  if (typeof value !== 'string') {
    return value;
  }

  const trimmed = value.trim().replaceAll(',', '');

  if (trimmed === '') {
    return undefined;
  }

  return /^\d+(\.\d+)?$/.test(trimmed) ? Number(trimmed) : trimmed;
};

const idSchema = z.string().regex(/^[\w-]{1,64}$/);

export const propertyInputSchema = z.object({
  /** Present for existing properties, absent for new ones. */
  id: idSchema.optional(),
  label: z.string().trim().min(1, 'Enter a label, e.g. Home').max(60, 'Use up to 60 characters'),
  street: z.string().trim().min(3, 'Enter the street address').max(120, 'Use up to 120 characters'),
  city: z.string().trim().min(2, 'Enter the city').max(60, 'Use up to 60 characters'),
  state: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/, 'Use a 2-letter state code, e.g. TX'),
  zip: z
    .string()
    .trim()
    .regex(/^\d{5}(-\d{4})?$/, 'Use a 5-digit ZIP code'),
  areaSqft: z.preprocess(
    toAreaValue,
    z
      .number({
        error: (issue) =>
          issue.input === undefined
            ? 'Enter the area in square feet'
            : 'Use digits only, e.g. 4500',
      })
      .int('Use a whole number')
      .min(100, 'Area must be at least 100 sq ft')
      .max(1_000_000, 'Area must be at most 1,000,000 sq ft'),
  ),
});

/** Field-level rules; also used by the client form for inline validation. */
export const clientInputBaseSchema = z.object({
  type: z.enum(CLIENT_TYPES),
  name: z
    .string()
    .trim()
    .min(2, 'Enter a name (at least 2 characters)')
    .max(100, 'Use up to 100 characters'),
  contactName: z.string().trim().max(100, 'Use up to 100 characters'),
  email: z
    .string()
    .trim()
    .max(120, 'Use up to 120 characters')
    .pipe(z.email('Enter a valid email')),
  phone: z
    .string()
    .trim()
    .regex(/^[\d\s()+.-]{7,30}$/, 'Enter a valid phone number'),
  tags: z
    .array(z.string().trim().min(1).max(30, 'Tags can have up to 30 characters'))
    .max(CLIENT_LIMITS.maxTags, `Add up to ${CLIENT_LIMITS.maxTags} tags`)
    .transform((tags) => [...new Set(tags)]),
  notes: z
    .string()
    .trim()
    .max(CLIENT_LIMITS.maxNotesLength, `Use up to ${CLIENT_LIMITS.maxNotesLength} characters`),
  properties: z
    .array(propertyInputSchema)
    .min(1, 'Add at least one property')
    .max(CLIENT_LIMITS.maxProperties, `Add up to ${CLIENT_LIMITS.maxProperties} properties`),
});

/** Contact person rule for commercial clients (the form shows the field only for them). */
export const commercialContactNameSchema = z
  .string()
  .trim()
  .min(2, 'Enter the contact person for a commercial client')
  .max(100, 'Use up to 100 characters');

export const clientInputSchema = clientInputBaseSchema.superRefine((client, context) => {
  if (
    client.type === 'commercial' &&
    !commercialContactNameSchema.safeParse(client.contactName).success
  ) {
    context.addIssue({
      code: 'custom',
      path: ['contactName'],
      message: 'Enter the contact person for a commercial client',
    });
  }
});

export type PropertyInputType = z.infer<typeof propertyInputSchema>;
export type ClientInputType = z.infer<typeof clientInputSchema>;
/** Shape before parsing, e.g. form values. */
export type ClientInputValuesType = z.input<typeof clientInputSchema>;
