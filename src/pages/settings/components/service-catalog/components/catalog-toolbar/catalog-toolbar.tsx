import { PlusOutlined } from '@ant-design/icons';
import type { ServiceCategoryType } from '@shared/types';
import { Button, Select } from 'antd';

import { SearchInput } from '@/components';

import { ADD_SERVICE_BUTTON_ID, CATEGORY_OPTIONS } from '../../constants';
import styles from './styles.module.css';
import type { CatalogToolbarPropsInterface } from './types';

export const CatalogToolbar = (props: CatalogToolbarPropsInterface) => {
  const { params, setParams, hasActiveFilters, onResetFilters, onAdd } = props;

  const handleSearch = (search: string) => {
    setParams({ search }, { replace: true });
  };

  const handleCategoryChange = (category: ServiceCategoryType | undefined) => {
    setParams({ category });
  };

  return (
    <div className={styles.toolbar}>
      <SearchInput
        className={styles.search}
        value={params.search}
        onSearch={handleSearch}
        label="Search services"
        description="Search by service name or description"
      />
      <Select
        className={styles.category}
        value={params.category}
        onChange={handleCategoryChange}
        options={CATEGORY_OPTIONS}
        placeholder="All categories"
        allowClear
        aria-label="Category"
      />
      {hasActiveFilters && (
        <Button type="link" onClick={onResetFilters}>
          Clear filters
        </Button>
      )}
      <Button
        id={ADD_SERVICE_BUTTON_ID}
        icon={<PlusOutlined />}
        className={styles.add}
        onClick={onAdd}
      >
        Add service
      </Button>
    </div>
  );
};
