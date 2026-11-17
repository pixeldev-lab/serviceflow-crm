import { clientsListQuerySchema } from '@shared/schemas';
import { Form, Select } from 'antd';
import { useEffect, useMemo, useState } from 'react';

import { useClientQuery, useClientsQuery } from '@/api';
import { useDebouncedValue } from '@/hooks';

import { JOB_RULES } from '../../constants';
import type { JobFormValuesInterface } from '../../types';
import { toClientOptions } from './helpers';
import styles from './styles.module.css';
import type { ClientPropertyFieldsPropsInterface } from './types';

/** Client search and the dependent property select. */
export const ClientPropertyFields = (props: ClientPropertyFieldsPropsInterface) => {
  const { initialClientName } = props;
  const form = Form.useFormInstance<JobFormValuesInterface>();
  const clientId = Form.useWatch('clientId', form);
  const propertyId = Form.useWatch('propertyId', form);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const clientsParams = useMemo(
    () => clientsListQuerySchema.parse({ search: debouncedSearch, pageSize: '20' }),
    [debouncedSearch],
  );
  const clientsQuery = useClientsQuery(clientsParams);
  const clientQuery = useClientQuery(clientId);
  const properties = clientQuery.data?.properties ?? [];
  const selectedName = clientQuery.data?.client.name ?? initialClientName;
  const clientOptions = toClientOptions(clientsQuery.data?.items ?? [], {
    id: clientId,
    name: selectedName,
  });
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
        <Select
          showSearch
          filterOption={false}
          onSearch={setSearch}
          onChange={handleClientChange}
          options={clientOptions}
          optionRender={(option) => (
            <span className={styles.option}>
              <span>{option.data.label}</span>
              {option.data.description && (
                <span className={styles.description}>{option.data.description}</span>
              )}
            </span>
          )}
          loading={clientsQuery.isFetching}
          placeholder="Search clients"
          notFoundContent={clientsQuery.isFetching ? 'Searching…' : 'No clients found'}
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
