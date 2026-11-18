import type { InvoiceInterface } from '@shared/types';

import { formatDate, pluralize } from '@/helpers';

import { getDaysFromToday } from '../../helpers';
import type { StatusNoteInterface } from './types';

/** One line that says where the invoice stands and what happens next. */
export const getStatusNote = (invoice: InvoiceInterface): StatusNoteInterface => {
  if (invoice.status === 'paid') {
    return {
      text: invoice.paidAt ? `Paid on ${formatDate(invoice.paidAt)}` : 'Paid',
      tone: 'success',
    };
  }

  if (invoice.status === 'draft') {
    return { text: 'Not sent to the client yet', tone: 'secondary' };
  }

  const days = getDaysFromToday(invoice.dueDate);

  if (days < 0) {
    return { text: `${pluralize(-days, 'day')} overdue`, tone: 'danger' };
  }

  return {
    text: days === 0 ? 'Due today' : `Due in ${pluralize(days, 'day')}`,
    tone: 'secondary',
  };
};
