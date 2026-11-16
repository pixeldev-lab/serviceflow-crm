/** Stored invoice statuses. `overdue` is derived from the due date and is never stored. */
export const INVOICE_STATUSES = ['draft', 'sent', 'paid'] as const;
