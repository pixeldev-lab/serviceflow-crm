import type { InvoiceStatusType } from '@shared/types';
import { useState } from 'react';

import { FilterChips, FilterField, FilterSheet, MobileFilterBar } from '@/components';

import { SORT_OPTIONS, STATUS_OPTIONS } from '../../constants';
import { toStatusPatch } from '../../helpers';
import { PaidDatesField } from '../paid-dates-field';
import { getActiveChips, getSortKey } from './helpers';
import styles from './styles.module.css';
import type { InvoicesMobileFiltersPropsInterface } from './types';

const SORT_TAG_OPTIONS = SORT_OPTIONS.map((option) => ({
  value: option.key,
  label: option.label,
}));

export const InvoicesMobileFilters = (props: InvoicesMobileFiltersPropsInterface) => {
  const { params, setParams, resultCount, isCountLoading } = props;
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const chips = getActiveChips(params, setParams);

  const handleSearch = (search: string) => {
    setParams({ search }, { replace: true });
  };

  const handleStatusChange = (status: InvoiceStatusType[]) => {
    setParams(toStatusPatch(status), { replace: true });
  };

  const handleSortChange = (key: string | null) => {
    const option = SORT_OPTIONS.find((candidate) => candidate.key === key);

    if (option) {
      setParams({ sortBy: option.sortBy, sortOrder: option.sortOrder }, { replace: true });
    }
  };

  const handleReset = () => {
    setParams(toStatusPatch([]), { replace: true });
  };

  const handleOpenSheet = () => {
    setIsSheetOpen(true);
  };

  const handleCloseSheet = () => {
    setIsSheetOpen(false);
  };

  return (
    <div className={styles.root}>
      <MobileFilterBar
        search={params.search}
        onSearch={handleSearch}
        searchLabel="Search invoices"
        chips={chips}
        onOpenFilters={handleOpenSheet}
      />
      <FilterSheet
        open={isSheetOpen}
        onClose={handleCloseSheet}
        onReset={handleReset}
        resultCount={resultCount}
        isCountLoading={isCountLoading}
        hasActiveFilters={chips.length > 0}
      >
        <FilterField label="Status">
          <FilterChips<InvoiceStatusType>
            isMultiple
            options={STATUS_OPTIONS}
            value={params.status}
            onChange={handleStatusChange}
          />
        </FilterField>
        <PaidDatesField params={params} setParams={setParams} />
        <FilterField label="Sort by">
          <FilterChips<string>
            options={SORT_TAG_OPTIONS}
            value={getSortKey(params)}
            onChange={handleSortChange}
            isRequired
          />
        </FilterField>
      </FilterSheet>
    </div>
  );
};
