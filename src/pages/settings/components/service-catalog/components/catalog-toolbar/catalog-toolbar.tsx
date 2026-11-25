import type { ServiceCategoryType } from '@shared/types';
import { Button, Select } from 'antd';

import { SearchInput } from '@/components';

import { CATEGORY_OPTIONS, SEARCH_DESCRIPTION } from '../../constants';
import styles from './styles.module.css';
import type { CatalogToolbarPropsInterface } from './types';

export const CatalogToolbar = (props: CatalogToolbarPropsInterface) => {
  const { params, setParams, hasActiveFilters, onResetFilters } = props;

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
        description={SEARCH_DESCRIPTION}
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
