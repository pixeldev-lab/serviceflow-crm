import { UndoOutlined } from '@ant-design/icons';
import { App, Button } from 'antd';

import { useUndoInvoicePaymentMutation } from '@/api';
import { focusPageHeading } from '@/helpers';
import { useToast } from '@/hooks';

import { getUndoPaymentContent } from './helpers';
import styles from './styles.module.css';
import type { UndoPaymentButtonPropsInterface } from './types';

/** Asks first, then moves a paid invoice back to Sent (or Overdue), e.g. after a mistaken entry. */
export const UndoPaymentButton = (props: UndoPaymentButtonPropsInterface) => {
  const { invoice } = props;
  const { modal } = App.useApp();
  const toast = useToast();
  const { mutateAsync } = useUndoInvoicePaymentMutation();

  // The button unmounts once the invoice comes back unpaid, so per-call callbacks would be lost.
  const handleUndo = () =>
    mutateAsync(invoice.id).then(
      () => {
        toast.success(`Payment for ${invoice.number} undone.`);
        focusPageHeading();
      },
      (error: unknown) => {
        toast.error(error);
      },
    );

  const handleClick = () => {
    void modal.confirm({
      title: `Undo payment for ${invoice.number}?`,
      content: getUndoPaymentContent(invoice),
      okText: 'Undo payment',
      cancelText: 'Cancel',
      onOk: handleUndo,
    });
  };

  return (
    <Button type="text" icon={<UndoOutlined />} onClick={handleClick} className={styles.button}>
      Undo payment
    </Button>
  );
};
