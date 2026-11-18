import type { InvoiceStatusType } from '@shared/types';
import { Button, Select } from 'antd';

import { SearchInput } from '@/components';

import { STATUS_OPTIONS } from '../../constants';
import styles from './styles.module.css';
import type { InvoicesToolbarPropsInterface } from './types';

export const InvoicesToolbar = (props: InvoicesToolbarPropsInterface) => {
  const { params, setParams, hasActiveFilters, onResetFilters } = props;

  const handleSearch = (search: string) => {
    setParams({ search }, { replace: true });
  };

  const handleStatusChange = (status: InvoiceStatusType[]) => {
    setParams({ status });
  };

  return (
    <div className={styles.toolbar}>
      <SearchInput
        className={styles.search}
        value={params.search}
        onSearch={handleSearch}
        placeholder="Search invoice #, client or job #"
      />
      <Select
        className={styles.select}
        mode="multiple"
        maxTagCount="responsive"
        value={params.status}
        onChange={handleStatusChange}
        options={STATUS_OPTIONS}
        placeholder="All statuses"
        allowClear
        aria-label="Status"
      />
      {hasActiveFilters && (
        <Button type="link" onClick={onResetFilters}>
          Clear filters
        </Button>
      )}
    </div>
  );
};
