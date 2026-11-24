import { clientInputSchema } from '@shared/schemas';
import { Button, Card, Form, Input, Select } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';

import { useClientTagsQuery } from '@/api';
import { ClientContactFields } from '@/components';
import { NEW_CLIENT_VALUES } from '@/constants';
import { useFormChanges, useSubmitClient, useUnsavedChangesGuard } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';
import type { ClientFormValuesInterface } from '@/types';

import { CLIENT_RULES } from '../../constants';
import { toClientInput, toFormValues } from '../../helpers';
import { PropertiesFields } from '../properties-fields';
import { TAG_TEXT_HOLD_MS } from './constants';
import styles from './styles.module.css';
import type { ClientFormContentPropsInterface } from './types';

export const ClientFormContent = (props: ClientFormContentPropsInterface) => {
  const { details, backLink } = props;
  const [form] = Form.useForm<ClientFormValuesInterface>();
  const navigate = useNavigate();
  const tagsQuery = useClientTagsQuery();
  const [isTouched, setIsTouched] = useState(false);
  /** Typed in the tags field, not a tag yet. */
  const [tagText, setTagText] = useState('');
  const [savedClientId, setSavedClientId] = useState<string | null>(null);
  const clientId = details?.client.id;
  const initialValues = useMemo(
    () => (details ? toFormValues(details) : NEW_CLIENT_VALUES),
    [details],
  );
  const hasChanges = useFormChanges({
    form,
    savedValues: details ? initialValues : undefined,
    schema: clientInputSchema,
    toInput: toClientInput,
  });
  // Typed text becomes a tag when the field loses the focus, e.g. by a tap on Save: the button
  // must be enabled by then.
  const canSave = !details || hasChanges || tagText !== '';
  const isDirty = !savedClientId && (details ? canSave : isTouched);
  const propertyJobs = useMemo(
    () => new Map(details?.properties.map((property) => [property.id, property.jobsCount]) ?? []),
    [details],
  );
  const tagOptions = (tagsQuery.data ?? []).map((tag) => ({ value: tag, label: tag }));

  const { submit, isSaving } = useSubmitClient({
    form,
    clientId,
    onSaved: (saved) => {
      setSavedClientId(saved.client.id);
    },
  });

  useUnsavedChangesGuard(isDirty);

  // Navigate after the guard has seen the form is not dirty, so saving never asks to discard.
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
    setIsTouched(true);
  };

  const handleTagSearch = (text: string) => {
    setTagText(text.trim());
  };

  const handleTagTextEnd = () => {
    // `hasChanges` follows the new tag a moment later; the button stays enabled meanwhile.
    window.setTimeout(() => {
      setTagText('');
    }, TAG_TEXT_HOLD_MS);
  };

  const handleCancel = () => {
    void navigate(backLink.path, { state: backLink.state });
  };

  return (
    <Form<ClientFormValuesInterface>
      form={form}
      layout="vertical"
      initialValues={initialValues}
      onValuesChange={handleValuesChange}
      onFinish={submit}
      requiredMark="optional"
      scrollToFirstError={{ block: 'center', behavior: 'smooth', focus: true }}
      className={styles.form}
    >
      <Card title="Client details">
        <ClientContactFields />
        <Form.Item name="tags" label="Tags" rules={CLIENT_RULES.tags}>
          <Select
            mode="tags"
            options={tagOptions}
            placeholder="Add tags, e.g. VIP or Maintenance plan"
            tokenSeparators={[',']}
            onSearch={handleTagSearch}
            onChange={handleTagTextEnd}
            onBlur={handleTagTextEnd}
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
        <Button type="primary" htmlType="submit" loading={isSaving} disabled={!canSave}>
          {clientId ? 'Save changes' : 'Create client'}
        </Button>
      </div>
    </Form>
  );
};
