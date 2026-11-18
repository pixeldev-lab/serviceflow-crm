import { z } from 'zod';

export const invoiceCreateInputSchema = z.object({
  jobId: z.string({ error: 'Choose a job' }).regex(/^[\w-]{1,64}$/, 'Choose a job'),
});

/** Field rules of the "Mark as paid" form; the date range is checked against the invoice. */
export const invoicePaymentInputSchema = z.object({
  paidDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a payment date'),
});

export type InvoiceCreateInputType = z.infer<typeof invoiceCreateInputSchema>;
export type InvoicePaymentInputType = z.infer<typeof invoicePaymentInputSchema>;
