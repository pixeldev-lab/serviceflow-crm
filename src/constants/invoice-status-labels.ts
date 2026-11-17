import type { InvoiceStatusType } from '@shared/types';

export const INVOICE_STATUS_LABELS: Record<InvoiceStatusType, string> = {
  draft: 'Draft',
  sent: 'Sent',
  overdue: 'Overdue',
  paid: 'Paid',
};
