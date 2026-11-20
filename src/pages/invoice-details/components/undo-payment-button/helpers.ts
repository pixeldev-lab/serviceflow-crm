import type { InvoiceInterface } from '@shared/types';

import { formatMoney } from '@/helpers';

import { getDaysFromToday } from '../../helpers';

/** Says which status the invoice returns to and what else changes. */
export const getUndoPaymentContent = (invoice: InvoiceInterface): string => {
  const status = getDaysFromToday(invoice.dueDate) < 0 ? 'Overdue' : 'Sent';

  return `The invoice goes back to ${status} and ${formatMoney(invoice.totalCents)} is no longer counted as revenue. You can mark it as paid again later.`;
};
