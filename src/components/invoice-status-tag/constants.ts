import type { InvoiceStatusType } from '@shared/types';

/** Semantic tag colours from the theme's status tokens. */
export const INVOICE_STATUS_COLORS: Record<InvoiceStatusType, string> = {
  draft: 'default',
  sent: 'processing',
  overdue: 'error',
  paid: 'success',
};
