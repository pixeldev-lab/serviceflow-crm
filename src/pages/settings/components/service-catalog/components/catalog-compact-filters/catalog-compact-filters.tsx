import type { ServiceCategoryType } from '@shared/types';
import { useState } from 'react';

import type { ActiveFilterChipInterface } from '@/components';
import { CompactFilterBar, FilterChips, FilterField, FilterSheet } from '@/components';
import { SERVICE_CATEGORY_LABELS } from '@/constants';

import { CATEGORY_OPTIONS, SEARCH_DESCRIPTION } from '../../constants';
import type { CatalogCompactFiltersPropsInterface } from './types';

/** Phones and tablets: every filter is behind the Filters button. */
export const CatalogCompactFilters = (props: CatalogCompactFiltersPropsInterface) => {
  const { params, setParams, resultCount, isCountLoading } = props;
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
    <>
      <CompactFilterBar
        search={params.search}
        onSearch={handleSearch}
        searchLabel="Search services"
        searchDescription={SEARCH_DESCRIPTION}
        chips={chips}
        onOpenFilters={handleOpenSheet}
      />
      <FilterSheet
        open={isSheetOpen}
        onClose={handleCloseSheet}
        onReset={handleResetSheetFilters}
        resultCount={resultCount}
        isCountLoading={isCountLoading}
        hasActiveFilters={chips.length > 0}
      >
        <FilterField label="Category">
          <FilterChips<ServiceCategoryType>
            options={CATEGORY_OPTIONS}
            value={params.category ?? null}
            onChange={handleCategoryChange}
          />
        </FilterField>
      </FilterSheet>
    </>
  );
};
