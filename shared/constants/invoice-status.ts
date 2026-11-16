/** Stored invoice statuses. `overdue` is derived from the due date and is never stored. */
export const INVOICE_STATUSES = ['draft', 'sent', 'paid'] as const;

/** Statuses shown in the UI and accepted by filters, including the derived `overdue`. */
export const INVOICE_DISPLAY_STATUSES = ['draft', 'sent', 'overdue', 'paid'] as const;
