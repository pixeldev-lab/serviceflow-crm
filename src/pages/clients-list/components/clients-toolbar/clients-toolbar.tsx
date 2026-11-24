import type { ClientTypeType } from '@shared/types';
import { Button, Select } from 'antd';

import { SearchInput } from '@/components';

import { CLIENT_TYPE_OPTIONS } from '../../constants';
import styles from './styles.module.css';
import type { ClientsToolbarPropsInterface } from './types';

export const ClientsToolbar = (props: ClientsToolbarPropsInterface) => {
  const { params, setParams, tags, hasActiveFilters, onResetFilters } = props;
  const tagOptions = tags.map((tag) => ({ value: tag, label: tag }));

  const handleSearch = (search: string) => {
    setParams({ search }, { replace: true });
  };

  const handleTypeChange = (type: ClientTypeType | undefined) => {
    setParams({ type });
  };

  const handleTagChange = (tag: string | undefined) => {
    setParams({ tag });
  };

  return (
    <div className={styles.toolbar}>
      <SearchInput
        className={styles.search}
        value={params.search}
        onSearch={handleSearch}
        label="Search clients"
        description="Search by name, contact person, email, phone or city"
      />
      <Select
        className={styles.select}
        value={params.type}
        onChange={handleTypeChange}
        options={CLIENT_TYPE_OPTIONS}
        placeholder="All types"
        allowClear
        aria-label="Client type"
      />
      <Select
        className={styles.select}
        value={params.tag}
        onChange={handleTagChange}
        options={tagOptions}
        placeholder="All tags"
        popupMatchSelectWidth={false}
        allowClear
        showSearch
        aria-label="Tag"
      />
      {/* Its place is kept without filters, so the first one does not move the fields. */}
      <Button
        type="link"
        className={styles.clear}
        data-hidden={!hasActiveFilters || undefined}
        onClick={onResetFilters}
      >
        Clear filters
      </Button>
    </div>
  );
};
