import { z } from 'zod';

export const COMPANY_LIMITS = {
  /** 25% in basis points. */
  maxTaxRateBps: 2500,
  maxPaymentTermsDays: 90,
} as const;

/** Field-level rules; also used by the company profile form for inline validation. */
export const companyInputBaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Enter the company name (at least 2 characters)')
    .max(100, 'Use up to 100 characters'),
  email: z
    .string()
    .trim()
    .max(120, 'Use up to 120 characters')
    .pipe(z.email('Enter a valid email')),
  phone: z
    .string()
    .trim()
    .regex(/^[\d\s()+.-]{7,30}$/, 'Enter a valid phone number'),
  website: z
    .string()
    .trim()
    .max(120, 'Use up to 120 characters')
    .regex(/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i, 'Enter a website, e.g. greenleaf.com'),
  address: z
    .string()
    .trim()
    .min(5, 'Enter the business address')
    .max(200, 'Use up to 200 characters'),
  taxRateBps: z
    .number({ error: 'Enter the tax rate' })
    .int()
    .min(0, 'Tax rate cannot be negative')
    .max(COMPANY_LIMITS.maxTaxRateBps, 'Tax rate must be at most 25%'),
  paymentTermsDays: z
    .number({ error: 'Choose payment terms' })
    .int()
    .min(0, 'Payment terms cannot be negative')
    .max(COMPANY_LIMITS.maxPaymentTermsDays, 'Payment terms must be at most 90 days'),
});

export const companyInputSchema = companyInputBaseSchema;

/**
 * Tax rate typed as percent ("8.25") → basis points (825). Anything that is not a number with
 * up to two decimals stays text, so the number check reports it.
 */
export const taxRatePercentTextSchema = z.preprocess(
  (value) => {
    if (typeof value !== 'string') {
      return value;
    }

    const trimmed = value.trim().replace(/%$/, '').trim();

    if (trimmed === '') {
      return undefined;
    }

    return /^\d+(\.\d{1,2})?$/.test(trimmed) ? Math.round(Number(trimmed) * 100) : trimmed;
  },
  z
    .number({
      error: (issue) =>
        issue.input === undefined ? 'Enter the tax rate' : 'Use a percent, e.g. 8.25',
    })
    .int()
    .max(COMPANY_LIMITS.maxTaxRateBps, 'Tax rate must be at most 25%'),
);

export type CompanyInputType = z.infer<typeof companyInputSchema>;
