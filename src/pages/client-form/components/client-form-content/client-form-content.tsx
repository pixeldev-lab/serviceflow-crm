import { clientInputSchema } from '@shared/schemas';
import { Button, Card, Form, Input, Select } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';

import { isApiRequestError, useClientTagsQuery, useSaveClientMutation } from '@/api';
import { SegmentedField } from '@/components';
import { showFormErrors, toFormFieldErrors, toZodFieldErrors } from '@/helpers';
import { useToast, useUnsavedChangesGuard } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import { CLIENT_RULES, CLIENT_TYPE_SEGMENTS, NEW_CLIENT_VALUES } from '../../constants';
import { toFormValues } from '../../helpers';
import type { ClientFormValuesInterface } from '../../types';
import { PropertiesFields } from '../properties-fields';
import styles from './styles.module.css';
import type { ClientFormContentPropsInterface } from './types';

export const ClientFormContent = (props: ClientFormContentPropsInterface) => {
  const { details, backLink } = props;
  const [form] = Form.useForm<ClientFormValuesInterface>();
  const navigate = useNavigate();
  const toast = useToast();
  const tagsQuery = useClientTagsQuery();
  const saveMutation = useSaveClientMutation();
  const [isDirty, setIsDirty] = useState(false);
  const [savedClientId, setSavedClientId] = useState<string | null>(null);
  const type = Form.useWatch('type', form);
  const clientId = details?.client.id;
  const initialValues = useMemo(
    () => (details ? toFormValues(details) : NEW_CLIENT_VALUES),
    [details],
  );
  const propertyJobs = useMemo(
    () => new Map(details?.properties.map((property) => [property.id, property.jobsCount]) ?? []),
    [details],
  );
  const tagOptions = (tagsQuery.data ?? []).map((tag) => ({ value: tag, label: tag }));

  useUnsavedChangesGuard(isDirty);

  // Navigate after the guard has seen `isDirty = false`, so saving never asks to discard.
  useEffect(() => {
    if (savedClientId) {
      // Edit returns to the client with the client's own origin; a new client takes the form's.
      void navigate(buildPath.clientDetails(savedClientId), {
        replace: true,
        state: clientId ? backLink.state : backLink.routeState,
      });
    }
  }, [backLink, clientId, navigate, savedClientId]);

  const handleValuesChange = () => {
    setIsDirty(true);
  };

  const handleCancel = () => {
    void navigate(backLink.path, { state: backLink.state });
  };

  const handleFinish = async () => {
    // onFinish only passes fields that are rendered; hidden ones (contact person for
    // residential clients) must still be sent, so read every value from the store.
    const values = form.getFieldsValue(true);
    const parsed = clientInputSchema.safeParse(values);

    if (!parsed.success) {
      showFormErrors(form, toZodFieldErrors<ClientFormValuesInterface>(parsed.error));
      // Never fail silently, even if the invalid field is not on screen.
      toast.error('Please fix the highlighted fields.');

      return;
    }

    try {
      const saved = await saveMutation.mutateAsync({ clientId, input: parsed.data });

      toast.success(clientId ? 'Client updated.' : 'Client created.');
      setIsDirty(false);
      setSavedClientId(saved.client.id);
    } catch (error) {
      if (isApiRequestError(error) && error.fields.length > 0) {
        const listErrors = error.fields.filter((field) => field.path === 'properties');

        showFormErrors(
          form,
          toFormFieldErrors<ClientFormValuesInterface>(
            error.fields.filter((field) => field.path !== 'properties'),
          ),
        );
        toast.error(listErrors[0]?.message ?? 'Please fix the highlighted fields.');

        return;
      }

      toast.error(error);
    }
  };

  return (
    <Form<ClientFormValuesInterface>
      form={form}
      layout="vertical"
      initialValues={initialValues}
      onValuesChange={handleValuesChange}
      onFinish={handleFinish}
      requiredMark="optional"
      scrollToFirstError={{ block: 'center', behavior: 'smooth', focus: true }}
      className={styles.form}
    >
      <Card title="Client details">
        <SegmentedField name="type" label="Client type" options={CLIENT_TYPE_SEGMENTS} />
        <div className={styles.grid}>
          <Form.Item
            name="name"
            label={type === 'commercial' ? 'Company name' : 'Full name'}
            rules={CLIENT_RULES.name}
            required
          >
            <Input
              placeholder={type === 'commercial' ? 'Riverside Office Park' : 'Emily Henderson'}
              autoComplete={type === 'commercial' ? 'organization' : 'name'}
            />
          </Form.Item>
          {type === 'commercial' && (
            <Form.Item
              name="contactName"
              label="Contact person"
              rules={CLIENT_RULES.contactName}
              required
            >
              <Input placeholder="Karen Whitfield" autoComplete="name" />
            </Form.Item>
          )}
          <Form.Item name="email" label="Email" rules={CLIENT_RULES.email} required>
            <Input type="email" autoComplete="email" />
          </Form.Item>
          <Form.Item name="phone" label="Phone" rules={CLIENT_RULES.phone} required>
            <Input type="tel" autoComplete="tel" placeholder="(512) 555-0100" />
          </Form.Item>
        </div>
        <Form.Item name="tags" label="Tags" rules={CLIENT_RULES.tags}>
          <Select
            mode="tags"
            options={tagOptions}
            placeholder="Add tags, e.g. VIP or Maintenance plan"
            tokenSeparators={[',']}
          />
        </Form.Item>
        <Form.Item name="notes" label="Notes" rules={CLIENT_RULES.notes}>
          <Input.TextArea
            autoSize={{ minRows: 3, maxRows: 8 }}
            placeholder="Access details, preferences, anything the crew should know"
          />
        </Form.Item>
      </Card>
      <PropertiesFields propertyJobs={propertyJobs} />
      <div className={styles.actions}>
        <Button onClick={handleCancel}>Cancel</Button>
        <Button type="primary" htmlType="submit" loading={saveMutation.isPending}>
          {clientId ? 'Save changes' : 'Create client'}
        </Button>
      </div>
    </Form>
  );
};
