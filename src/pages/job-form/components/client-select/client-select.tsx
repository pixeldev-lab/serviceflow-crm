import { PlusOutlined } from '@ant-design/icons';
import { clientsListQuerySchema } from '@shared/schemas';
import { Select } from 'antd';
import { useMemo, useState } from 'react';

import { useClientsQuery } from '@/api';
import { useDebouncedValue } from '@/hooks';

import { NEW_CLIENT_VALUE } from './constants';
import { filterClientOptions, toClientOptions, withNewClientOption } from './helpers';
import styles from './styles.module.css';
import type { ClientOptionInterface, ClientSelectPropsInterface } from './types';

/** Client search; a finished search ends with a row that creates the client instead. */
export const ClientSelect = (props: ClientSelectPropsInterface) => {
  const { value, onChange, selectedName, selectedCity, onNewClient, ...fieldProps } = props;
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const term = search.trim();
  const clientsParams = useMemo(
    () => clientsListQuerySchema.parse({ search: debouncedSearch, pageSize: '20' }),
    [debouncedSearch],
  );
  const clientsQuery = useClientsQuery(clientsParams);
  const clients = clientsQuery.data?.items ?? [];
  const isSearching =
    search !== debouncedSearch || clientsQuery.isPending || clientsQuery.isPlaceholderData;

  const getOptions = (): ClientOptionInterface[] => {
    if (!term) {
      return toClientOptions(clients, { id: value, name: selectedName, city: selectedCity });
    }

    const options = toClientOptions(clients, {});

    if (isSearching) {
      return filterClientOptions(options, term);
    }

    return clientsQuery.isError ? [] : withNewClientOption(options, term);
  };

  const getEmptyText = () => {
    if (isSearching) {
      return 'Searching…';
    }

    return clientsQuery.isError
      ? 'Could not load clients. Check your connection and try again.'
      : 'No clients yet';
  };

  const handleChange = (nextValue: string | null) => {
    if (nextValue === NEW_CLIENT_VALUE) {
      onNewClient(term);

      return;
    }

    if (nextValue) {
      onChange?.(nextValue);
    }
  };

  return (
    <Select<string | null, ClientOptionInterface>
      {...fieldProps}
      // Never `undefined`: the select would keep the "New client" row as its own value.
      value={value ?? null}
      showSearch
      filterOption={false}
      onSearch={setSearch}
      onChange={handleChange}
      options={getOptions()}
      optionRender={(option) =>
        option.value === NEW_CLIENT_VALUE ? (
          <span className={styles.new}>
            <PlusOutlined className={styles.plus} />
            {option.label}
          </span>
        ) : (
          <span className={styles.option}>
            <span className={styles.name}>{option.label}</span>
            {option.data.description && (
              <span className={styles.description}>{option.data.description}</span>
            )}
          </span>
        )
      }
      loading={clientsQuery.isFetching}
      placeholder="Search clients"
      notFoundContent={<span className={styles.empty}>{getEmptyText()}</span>}
    />
  );
};
