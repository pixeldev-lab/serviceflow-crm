import { companyInputSchema } from '@shared/schemas';
import { Button, Form, Input, Select, Typography } from 'antd';
import { useEffect, useState } from 'react';

import { isApiRequestError, useSaveCompanyMutation } from '@/api';
import { PAYMENT_TERMS_OPTIONS } from '@/constants';
import { focusElementIfLost, showFormErrors, toFormFieldErrors, toZodFieldErrors } from '@/helpers';
import { useToast, useUnsavedChangesGuard } from '@/hooks';

import { COMPANY_FIELD_PATHS, COMPANY_RULES, SAVE_BUTTON_ID } from './constants';
import { hasChanges, toCompanyInput, toFormValues } from './helpers';
import styles from './styles.module.css';
import type { CompanyFormValuesInterface, CompanyProfileFormPropsInterface } from './types';

export const CompanyProfileForm = (props: CompanyProfileFormPropsInterface) => {
  const { company } = props;
  const [form] = Form.useForm<CompanyFormValuesInterface>();
  const toast = useToast();
  const saveMutation = useSaveCompanyMutation();
  const [shownCompany, setShownCompany] = useState(company);
  const [savedValues, setSavedValues] = useState(() => toFormValues(company));
  const [isDirty, setIsDirty] = useState(false);

  // New server data (a demo data reset, a save in another tab) replaces what the form shows;
  // otherwise "Save changes" would write the old values back over it.
  if (company !== shownCompany) {
    setShownCompany(company);
    setSavedValues(toFormValues(company));
    setIsDirty(false);
  }

  useEffect(() => {
    form.setFieldsValue(savedValues);
  }, [form, savedValues]);

  useUnsavedChangesGuard(isDirty);

  const handleValuesChange = () => {
    setIsDirty(hasChanges(form.getFieldsValue(true), savedValues));
  };

  const handleDiscard = () => {
    form.resetFields();
    form.setFieldsValue(savedValues);
    setIsDirty(false);
    // The buttons leave with the changes: the focus goes to the page heading.
    focusElementIfLost(SAVE_BUTTON_ID);
  };

  const handleFinish = async () => {
    const parsed = companyInputSchema.safeParse(toCompanyInput(form.getFieldsValue(true)));

    if (!parsed.success) {
      showFormErrors(
        form,
        toZodFieldErrors<CompanyFormValuesInterface>(parsed.error, COMPANY_FIELD_PATHS),
      );
      toast.error('Please fix the highlighted fields.');

      return;
    }

    try {
      const saved = await saveMutation.mutateAsync(parsed.data);
      const values = toFormValues(saved);

      form.setFieldsValue(values);
      setSavedValues(values);
      setIsDirty(false);
      toast.success('Company profile saved.');
      focusElementIfLost(SAVE_BUTTON_ID);
    } catch (error) {
      if (isApiRequestError(error) && error.fields.length > 0) {
        showFormErrors(
          form,
          toFormFieldErrors<CompanyFormValuesInterface>(error.fields, COMPANY_FIELD_PATHS),
        );
        toast.error('Please fix the highlighted fields.');

        return;
      }

      toast.error(error);
    }
  };

  return (
    <Form<CompanyFormValuesInterface>
      scrollToFirstError={{ block: 'center', behavior: 'smooth', focus: true }}
      form={form}
      layout="vertical"
      initialValues={savedValues}
      onValuesChange={handleValuesChange}
      onFinish={handleFinish}
      requiredMark="optional"
    >
      <div className={styles.grid}>
        <Form.Item name="name" label="Company name" rules={COMPANY_RULES.name} required>
          <Input autoComplete="organization" />
        </Form.Item>
        <Form.Item name="website" label="Website" rules={COMPANY_RULES.website} required>
          <Input autoComplete="url" placeholder="greenleaf.com" />
        </Form.Item>
        <Form.Item name="email" label="Email" rules={COMPANY_RULES.email} required>
          <Input type="email" autoComplete="email" />
        </Form.Item>
        <Form.Item name="phone" label="Phone" rules={COMPANY_RULES.phone} required>
          <Input type="tel" autoComplete="tel" placeholder="(512) 555-0100" />
        </Form.Item>
        <Form.Item
          name="address"
          label="Address"
          rules={COMPANY_RULES.address}
          required
          className={styles.wide}
        >
          <Input autoComplete="street-address" />
        </Form.Item>
        <Form.Item
          name="taxRate"
          label="Sales tax rate"
          rules={COMPANY_RULES.taxRate}
          required
          extra="Added to the subtotal of new invoices."
        >
          <Input inputMode="decimal" suffix="%" placeholder="8.25" />
        </Form.Item>
        <Form.Item
          name="paymentTermsDays"
          label="Payment terms"
          rules={COMPANY_RULES.paymentTermsDays}
          required
          extra="Sets the due date of new invoices."
        >
          <Select options={PAYMENT_TERMS_OPTIONS} />
        </Form.Item>
      </div>
      <div className={styles.footer}>
        <Typography.Text type="secondary" className={styles.note}>
          Shown on every invoice. Existing invoices keep their tax and due dates.
        </Typography.Text>
        <div className={styles.actions}>
          {(isDirty || saveMutation.isPending) && (
            <>
              <Button onClick={handleDiscard} disabled={saveMutation.isPending}>
                Discard
              </Button>
              <Button
                id={SAVE_BUTTON_ID}
                type="primary"
                htmlType="submit"
                loading={saveMutation.isPending}
              >
                Save changes
              </Button>
            </>
          )}
        </div>
      </div>
    </Form>
  );
};
