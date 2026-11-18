import { CheckOutlined, PrinterOutlined, SendOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useState } from 'react';

import { useSendInvoiceMutation } from '@/api';
import { useToast } from '@/hooks';

import { MarkPaidModal } from '../mark-paid-modal';
import type { InvoiceActionsPropsInterface } from './types';

/** Print plus the next step: Draft → "Mark as sent", Sent/Overdue → "Mark as paid". */
export const InvoiceActions = (props: InvoiceActionsPropsInterface) => {
  const { invoice } = props;
  const toast = useToast();
  const sendMutation = useSendInvoiceMutation();
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const canPay = invoice.status === 'sent' || invoice.status === 'overdue';

  const handlePrint = () => {
    window.print();
  };

  const handleSend = () => {
    sendMutation.mutate(invoice.id, {
      onSuccess: () => {
        toast.success(`${invoice.number} marked as sent.`);
      },
      onError: (error) => {
        toast.error(error);
      },
    });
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
      <MarkPaidModal invoice={invoice} open={isPayModalOpen} onClose={handleClosePayModal} />
    </>
  );
};
