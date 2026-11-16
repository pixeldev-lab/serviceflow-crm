import type { ServiceCategoryType } from '@shared/types';
import { Tag } from 'antd';
import { useState } from 'react';

import type { ActiveFilterChipInterface } from '@/components';
import { FilterField, FilterSheet, MobileFilterBar } from '@/components';
import { SERVICE_CATEGORY_LABELS } from '@/constants';

import { CATEGORY_OPTIONS } from '../../constants';
import styles from './styles.module.css';
import type { CatalogMobileFiltersPropsInterface } from './types';

export const CatalogMobileFilters = (props: CatalogMobileFiltersPropsInterface) => {
  const { params, setParams, resultCount } = props;
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const handleSearch = (search: string) => {
    setParams({ search }, { replace: true });
  };

  const handleCategoryChange = (category: ServiceCategoryType | null) => {
    setParams({ category: category ?? undefined }, { replace: true });
  };

  const handleResetSheetFilters = () => {
    setParams({ category: undefined }, { replace: true });
  };

  const handleOpenSheet = () => {
    setIsSheetOpen(true);
  };

  const handleCloseSheet = () => {
    setIsSheetOpen(false);
  };

  const chips: ActiveFilterChipInterface[] = params.category
    ? [
        {
          key: 'category',
          label: SERVICE_CATEGORY_LABELS[params.category],
          onRemove: handleResetSheetFilters,
        },
      ]
    : [];

  return (
    <div className={styles.root}>
      <MobileFilterBar
        search={params.search}
        onSearch={handleSearch}
        searchPlaceholder="Search services"
        chips={chips}
        onOpenFilters={handleOpenSheet}
      />
      <FilterSheet
        open={isSheetOpen}
        onClose={handleCloseSheet}
        onReset={handleResetSheetFilters}
        resultCount={resultCount}
        hasActiveFilters={chips.length > 0}
      >
        <FilterField label="Category">
          <Tag.CheckableTagGroup<ServiceCategoryType>
            className={styles.options}
            classNames={{ item: styles.option }}
            options={CATEGORY_OPTIONS}
            value={params.category ?? null}
            onChange={handleCategoryChange}
          />
        </FilterField>
      </FilterSheet>
    </div>
  );
};
