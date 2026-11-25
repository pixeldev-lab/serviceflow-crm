import { Form, Select } from 'antd';
import { useEffect } from 'react';

import { useClientQuery } from '@/api';

import { JOB_RULES } from '../../constants';
import type { JobFormValuesInterface } from '../../types';
import { ClientSelect } from '../client-select';
import styles from './styles.module.css';
import type { ClientPropertyFieldsPropsInterface } from './types';

/** Client search and the dependent property select. */
export const ClientPropertyFields = (props: ClientPropertyFieldsPropsInterface) => {
  const { initialClientName, onNewClient } = props;
  const form = Form.useFormInstance<JobFormValuesInterface>();
  const clientId = Form.useWatch('clientId', form);
  const propertyId = Form.useWatch('propertyId', form);
  const clientQuery = useClientQuery(clientId);
  const properties = clientQuery.data?.properties ?? [];
  const selectedName = clientQuery.data?.client.name ?? initialClientName;
  const propertyOptions = properties.map((property) => ({
    value: property.id,
    label: `${property.label} — ${property.street}, ${property.city}`,
  }));

  // A client with a single property needs no extra choice.
  useEffect(() => {
    const clientProperties = clientQuery.data?.properties ?? [];
    const [onlyProperty] = clientProperties;

    if (clientProperties.length === 1 && onlyProperty && !propertyId) {
      form.setFieldValue('propertyId', onlyProperty.id);
    }
  }, [form, clientQuery.data, propertyId]);

  const handleClientChange = () => {
    form.setFieldValue('propertyId', undefined);
  };

  return (
    <div className={styles.grid}>
      <Form.Item name="clientId" label="Client" rules={JOB_RULES.clientId} required>
        <ClientSelect
          selectedName={selectedName}
          selectedCity={properties[0]?.city}
          onChange={handleClientChange}
          onNewClient={onNewClient}
        />
      </Form.Item>
      <Form.Item name="propertyId" label="Property" rules={JOB_RULES.propertyId} required>
        <Select
          options={propertyOptions}
          disabled={!clientId}
          loading={Boolean(clientId) && clientQuery.isPending}
          placeholder={clientId ? 'Choose a property' : 'Choose a client first'}
        />
      </Form.Item>
    </div>
  );
};
