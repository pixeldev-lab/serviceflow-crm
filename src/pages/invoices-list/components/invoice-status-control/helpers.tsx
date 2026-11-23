import type { InvoiceStatusType } from '@shared/types';

import { InvoiceStatusTag, type StatusMenuItemsType, StatusOption } from '@/components';

export const getInvoiceStatusControlId = (invoiceId: string): string =>
  `invoice-status-${invoiceId}`;

/** The next step of an invoice; a paid one has none (its payment is undone on its page). */
export const getStatusMenuItems = (status: InvoiceStatusType): StatusMenuItemsType => {
  if (status === 'paid') {
    return [];
  }

  if (status === 'draft') {
    return [
      {
        key: 'sent',
        label: (
          <StatusOption>
            <InvoiceStatusTag status="sent" />
          </StatusOption>
        ),
      },
    ];
  }

  return [
    {
      key: 'paid',
      label: (
        <StatusOption hint="choose a date">
          <InvoiceStatusTag status="paid" />
        </StatusOption>
      ),
    },
  ];
};
