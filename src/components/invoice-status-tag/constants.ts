import type { InvoiceStatusType } from '@shared/types';

export const INVOICE_STATUS_COLORS: Record<InvoiceStatusType, string> = {
  draft: 'default',
  sent: 'blue',
  overdue: 'red',
  paid: 'green',
};
