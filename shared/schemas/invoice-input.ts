import { z } from 'zod';

import { COMPANY_LIMITS } from './company-input.ts';

export const INVOICE_LIMITS = {
  maxNoteLength: 500,
} as const;

export const invoiceCreateInputSchema = z.object({
  jobId: z.string({ error: 'Choose a job' }).regex(/^[\w-]{1,64}$/, 'Choose a job'),
});

/** Field rules of the "Mark as paid" form; the date range is checked against the invoice. */
export const invoicePaymentInputSchema = z.object({
  paidDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a payment date'),
});

/** Field rules of the draft "Edit" form; the issue date range is checked against the job. */
export const invoiceUpdateInputBaseSchema = z.object({
  issueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose an issue date'),
  paymentTermsDays: z
    .number({ error: 'Choose payment terms' })
    .int('Choose payment terms')
    .min(0, 'Payment terms cannot be negative')
    .max(COMPANY_LIMITS.maxPaymentTermsDays, 'Payment terms must be at most 90 days'),
  note: z
    .string()
    .trim()
    .max(INVOICE_LIMITS.maxNoteLength, `Use up to ${INVOICE_LIMITS.maxNoteLength} characters`),
});

export const invoiceUpdateInputSchema = invoiceUpdateInputBaseSchema;

export type InvoiceCreateInputType = z.infer<typeof invoiceCreateInputSchema>;
export type InvoicePaymentInputType = z.infer<typeof invoicePaymentInputSchema>;
export type InvoiceUpdateInputType = z.infer<typeof invoiceUpdateInputSchema>;
