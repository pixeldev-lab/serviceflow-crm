import { INVOICE_LIMITS, invoiceUpdateInputSchema } from '@shared/schemas';
import { App, DatePicker, Form, Input, Modal, Select, Typography } from 'antd';
import { useState } from 'react';

import { isApiRequestError, useUpdateInvoiceMutation } from '@/api';
import { PICKER_FIELD_PROPS } from '@/constants';
import {
  formatDate,
  preventEnterSubmit,
  showFormErrors,
  toFormFieldErrors,
  toZodFieldErrors,
} from '@/helpers';
import { useFormChanges, useToast, useUnsavedChangesGuard } from '@/hooks';

import { EDIT_INVOICE_RULES } from './constants';
import {
  getDueDate,
  getPaymentTermsOptions,
  isIssueDateDisabled,
  keepAllowedDate,
  toFormValues,
  toUpdateInput,
} from './helpers';
import styles from './styles.module.css';
import type { EditInvoiceFormValuesInterface, EditInvoiceModalPropsInterface } from './types';

/** Draft only: issue date, payment terms (→ due date) and note. Mounted only while open. */
export const EditInvoiceModal = (props: EditInvoiceModalPropsInterface) => {
  const { details, onClose } = props;
  const { invoice, job } = details;
  const [form] = Form.useForm<EditInvoiceFormValuesInterface>();
  const { modal } = App.useApp();
  const toast = useToast();
  const updateMutation = useUpdateInvoiceMutation();
  const [initialValues] = useState(() => toFormValues(invoice));
  const [termsOptions] = useState(() => getPaymentTermsOptions(initialValues.paymentTermsDays));
  const hasChanges = useFormChanges({
    form,
    savedValues: initialValues,
    schema: invoiceUpdateInputSchema,
    toInput: toUpdateInput,
  });
  const issueDate = Form.useWatch('issueDate', form);
  const paymentTermsDays = Form.useWatch('paymentTermsDays', form);
  const dueDate = getDueDate(
    issueDate === undefined ? initialValues.issueDate : issueDate,
    paymentTermsDays ?? initialValues.paymentTermsDays,
  );
  const isDateDisabled = isIssueDateDisabled(job.scheduledDate);
  const formId = `invoice-form-${invoice.id}`;

  useUnsavedChangesGuard(hasChanges);

  const handleCancel = () => {
    if (!hasChanges) {
      onClose();

      return;
    }

    void modal.confirm({
      title: 'Discard changes?',
      content: 'Your changes to this draft will be lost.',
      okText: 'Discard',
      okButtonProps: { danger: true },
      cancelText: 'Keep editing',
      onOk: onClose,
    });
  };

  const handleFinish = async () => {
    // Read every value from the store: onFinish only passes rendered fields.
    const parsed = invoiceUpdateInputSchema.safeParse(toUpdateInput(form.getFieldsValue(true)));

    if (!parsed.success) {
      showFormErrors(form, toZodFieldErrors<EditInvoiceFormValuesInterface>(parsed.error));

      return;
    }

    try {
      await updateMutation.mutateAsync({ invoiceId: invoice.id, input: parsed.data });
      toast.success(`${invoice.number} updated.`);
      onClose();
    } catch (error) {
      if (isApiRequestError(error) && error.fields.length > 0) {
        showFormErrors(form, toFormFieldErrors<EditInvoiceFormValuesInterface>(error.fields));

        return;
      }

      toast.error(error);
    }
  };

  return (
    <Modal
      open
      title={`Edit draft ${invoice.number}`}
      okText="Save changes"
      okButtonProps={{
        htmlType: 'submit',
        form: formId,
        loading: updateMutation.isPending,
        disabled: !hasChanges,
      }}
      onCancel={handleCancel}
      mask={{ closable: false }}
      width={520}
    >
      <Typography.Paragraph type="secondary">
        Line items and totals come from job #{job.number}.
      </Typography.Paragraph>
      <Form<EditInvoiceFormValuesInterface>
        scrollToFirstError={{ block: 'center', behavior: 'smooth', focus: true }}
        id={formId}
        form={form}
        layout="vertical"
        requiredMark="optional"
        initialValues={initialValues}
        onFinish={handleFinish}
        className={styles.form}
      >
        <div className={styles.grid}>
          <Form.Item
            {...PICKER_FIELD_PROPS}
            name="issueDate"
            label="Issue date"
            // A typed date outside the range is not taken, as the calendar does not offer it.
            normalize={keepAllowedDate(isDateDisabled)}
            rules={EDIT_INVOICE_RULES.issueDate}
            required
            extra={`From the job date (${formatDate(job.scheduledDate)}) to today.`}
          >
            <DatePicker
              className={styles.picker}
              format="MMM D, YYYY"
              allowClear={false}
              disabledDate={isDateDisabled}
              onKeyDown={preventEnterSubmit}
            />
          </Form.Item>
          <Form.Item
            name="paymentTermsDays"
            label="Payment terms"
            rules={EDIT_INVOICE_RULES.paymentTermsDays}
            required
            extra={dueDate ? `Due ${formatDate(dueDate)}` : undefined}
          >
            <Select options={termsOptions} />
          </Form.Item>
        </div>
        <Form.Item
          name="note"
          label="Note"
          rules={EDIT_INVOICE_RULES.note}
          extra="Printed on the invoice, e.g. payment instructions or a thank-you."
          className={styles.noteItem}
        >
          <Input.TextArea
            autoSize={{ minRows: 3, maxRows: 6 }}
            showCount
            maxLength={INVOICE_LIMITS.maxNoteLength}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};
