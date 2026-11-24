import { invoicePaymentInputSchema } from '@shared/schemas';
import { DatePicker, Form, Modal, Typography } from 'antd';

import { isApiRequestError, usePayInvoiceMutation } from '@/api';
import {
  formatDate,
  formatMoney,
  preventEnterSubmit,
  showFormErrors,
  toFormFieldErrors,
  toZodFieldErrors,
} from '@/helpers';
import { useGettingStarted, useToast } from '@/hooks';

import { PAID_DATE_RULE } from './constants';
import { getInitialValues, isPaymentDateDisabled, toPaymentInput } from './helpers';
import styles from './styles.module.css';
import type { MarkPaidFormValuesInterface, MarkPaidModalPropsInterface } from './types';

/** Records a payment; the dialog stays open until the answer comes. */
export const MarkPaidModal = (props: MarkPaidModalPropsInterface) => {
  const { invoice, open, onClose, onPaid } = props;
  const [form] = Form.useForm<MarkPaidFormValuesInterface>();
  const toast = useToast();
  const { completeStep } = useGettingStarted();
  const { mutate, isPending } = usePayInvoiceMutation();

  const handleSubmit = () => {
    // Read every value from the store: onFinish only passes rendered fields.
    const parsed = invoicePaymentInputSchema.safeParse(toPaymentInput(form.getFieldsValue(true)));

    if (!parsed.success) {
      showFormErrors(form, toZodFieldErrors<MarkPaidFormValuesInterface>(parsed.error));

      return;
    }

    mutate(
      { invoiceId: invoice.id, input: parsed.data },
      {
        onSuccess: () => {
          toast.success(`${invoice.number} marked as paid.`);
          completeStep('collect-payment');
          onClose();
          onPaid();
        },
        onError: (error) => {
          if (isApiRequestError(error) && error.fields.length > 0) {
            showFormErrors(form, toFormFieldErrors<MarkPaidFormValuesInterface>(error.fields));

            return;
          }

          toast.error(error);
        },
      },
    );
  };

  const handleCancel = () => {
    if (!isPending) {
      onClose();
    }
  };

  return (
    <Modal
      title={`Mark ${invoice.number} as paid`}
      open={open}
      onCancel={handleCancel}
      onOk={form.submit}
      okText="Mark as paid"
      confirmLoading={isPending}
      cancelButtonProps={{ disabled: isPending }}
      destroyOnHidden
      width={420}
    >
      <Typography.Paragraph type="secondary" className={styles.summary}>
        Record a payment of <strong>{formatMoney(invoice.totalCents)}</strong>. The invoice was
        issued on {formatDate(invoice.issueDate)}.
      </Typography.Paragraph>
      <Form
        scrollToFirstError={{ block: 'center', behavior: 'smooth', focus: true }}
        form={form}
        layout="vertical"
        requiredMark="optional"
        initialValues={getInitialValues()}
        onFinish={handleSubmit}
        preserve={false}
        className={styles.form}
      >
        <Form.Item name="paidDate" label="Payment date" rules={[PAID_DATE_RULE]} required>
          <DatePicker
            className={styles.picker}
            format="MMM D, YYYY"
            allowClear={false}
            disabledDate={isPaymentDateDisabled(invoice.issueDate)}
            onKeyDown={preventEnterSubmit}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};
