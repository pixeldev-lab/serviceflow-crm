import { useSendInvoiceMutation } from '@/api';
import { InvoiceStatusTag, StatusMenuButton, type StatusMenuClickHandlerType } from '@/components';
import { INVOICE_STATUS_LABELS } from '@/constants';
import { focusElementIfLost } from '@/helpers';
import { useToast } from '@/hooks';

import { getInvoiceStatusControlId, getStatusMenuItems } from './helpers';
import type { InvoiceStatusControlPropsInterface } from './types';

/** Status tag that opens the next step of an invoice: Draft → Sent, Sent or Overdue → Paid. */
export const InvoiceStatusControl = (props: InvoiceStatusControlPropsInterface) => {
  const { invoice, onPayRequest } = props;
  const toast = useToast();
  const { mutateAsync, isPending } = useSendInvoiceMutation();
  const items = getStatusMenuItems(invoice.status);

  const handleMenuClick: StatusMenuClickHandlerType = ({ key, domEvent }) => {
    domEvent.stopPropagation();

    if (key === 'paid') {
      // The same key press would also activate the button the opened dialog focuses.
      domEvent.preventDefault();
      onPayRequest(invoice);

      return;
    }

    if (isPending) {
      return;
    }

    // The sent invoice may leave the filtered list, and the control with it, before the answer.
    mutateAsync(invoice.id)
      .then(() => {
        toast.success(`${invoice.number} marked as sent.`);
      }, toast.error)
      .finally(() => focusElementIfLost(getInvoiceStatusControlId(invoice.id)));
  };

  if (items.length === 0) {
    return <InvoiceStatusTag status={invoice.status} />;
  }

  return (
    <StatusMenuButton
      id={getInvoiceStatusControlId(invoice.id)}
      label={INVOICE_STATUS_LABELS[invoice.status]}
      items={items}
      onMenuClick={handleMenuClick}
      isBusy={isPending}
    >
      <InvoiceStatusTag status={invoice.status} hasMenu />
    </StatusMenuButton>
  );
};
