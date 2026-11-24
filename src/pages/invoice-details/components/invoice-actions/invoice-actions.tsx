import { CheckOutlined, EditOutlined, PrinterOutlined, SendOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useState } from 'react';

import { useSendInvoiceMutation } from '@/api';
import { MarkPaidModal } from '@/components';
import { focusElementIfLost, focusPageHeading } from '@/helpers';
import { useToast } from '@/hooks';

import { EditInvoiceModal } from '../edit-invoice-modal';
import { EDIT_INVOICE_BUTTON_ID } from './constants';
import type { InvoiceActionsPropsInterface } from './types';

/**
 * Print plus the next step: Draft → "Edit" and "Mark as sent", Sent/Overdue → "Mark as paid".
 */
export const InvoiceActions = (props: InvoiceActionsPropsInterface) => {
  const { details } = props;
  const { invoice } = details;
  const toast = useToast();
  const sendMutation = useSendInvoiceMutation();
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const canPay = invoice.status === 'sent' || invoice.status === 'overdue';

  const handlePrint = () => {
    window.print();
  };

  const handleSend = () => {
    sendMutation.mutate(invoice.id, {
      onSuccess: () => {
        toast.success(`${invoice.number} marked as sent.`);
        // The Mark as sent button is replaced by Mark as paid.
        focusPageHeading();
      },
      onError: (error) => {
        toast.error(error);
      },
    });
  };

  const handleOpenEditModal = () => {
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    // The dialog unmounts at once, so it does not return the focus itself.
    focusElementIfLost(EDIT_INVOICE_BUTTON_ID);
  };

  const handleOpenPayModal = () => {
    setIsPayModalOpen(true);
  };

  const handleClosePayModal = () => {
    setIsPayModalOpen(false);
  };

  return (
    <>
      <Button icon={<PrinterOutlined />} onClick={handlePrint}>
        Print
      </Button>
      {invoice.status === 'draft' && (
        <Button id={EDIT_INVOICE_BUTTON_ID} icon={<EditOutlined />} onClick={handleOpenEditModal}>
          Edit
        </Button>
      )}
      {invoice.status === 'draft' && (
        <Button
          type="primary"
          icon={<SendOutlined />}
          onClick={handleSend}
          loading={sendMutation.isPending}
        >
          Mark as sent
        </Button>
      )}
      {canPay && (
        <Button type="primary" icon={<CheckOutlined />} onClick={handleOpenPayModal}>
          Mark as paid
        </Button>
      )}
      <MarkPaidModal
        invoice={invoice}
        open={isPayModalOpen}
        onClose={handleClosePayModal}
        // The Mark as paid button is gone once the invoice is paid.
        onPaid={focusPageHeading}
      />
      {isEditModalOpen && <EditInvoiceModal details={details} onClose={handleCloseEditModal} />}
    </>
  );
};
