import type { InvoiceStatusType } from '@shared/types';
import { useState } from 'react';

import type { ActiveFilterChipInterface } from '@/components';
import { FilterChips, FilterField, FilterSheet, MobileFilterBar } from '@/components';
import { INVOICE_STATUS_LABELS } from '@/constants';

import { SORT_OPTIONS, STATUS_OPTIONS } from '../../constants';
import { getSortKey } from './helpers';
import styles from './styles.module.css';
import type { InvoicesMobileFiltersPropsInterface } from './types';

const SORT_TAG_OPTIONS = SORT_OPTIONS.map((option) => ({
  value: option.key,
  label: option.label,
}));

export const InvoicesMobileFilters = (props: InvoicesMobileFiltersPropsInterface) => {
  const { params, setParams, resultCount } = props;
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const handleSearch = (search: string) => {
    setParams({ search }, { replace: true });
  };

  const handleStatusChange = (status: InvoiceStatusType[]) => {
    setParams({ status }, { replace: true });
  };

  const handleSortChange = (key: string | null) => {
    const option = SORT_OPTIONS.find((candidate) => candidate.key === key) ?? SORT_OPTIONS[0];

    if (option) {
      setParams({ sortBy: option.sortBy, sortOrder: option.sortOrder }, { replace: true });
    }
  };

  const handleReset = () => {
    setParams({ status: [] }, { replace: true });
  };

  const handleOpenSheet = () => {
    setIsSheetOpen(true);
  };

  const handleCloseSheet = () => {
    setIsSheetOpen(false);
  };

  const chips: ActiveFilterChipInterface[] = params.status.map((status) => ({
    key: `status-${status}`,
    label: INVOICE_STATUS_LABELS[status],
    onRemove: () => handleStatusChange(params.status.filter((item) => item !== status)),
  }));

  return (
    <div className={styles.root}>
      <MobileFilterBar
        search={params.search}
        onSearch={handleSearch}
        searchPlaceholder="Search invoices"
        chips={chips}
        onOpenFilters={handleOpenSheet}
      />
      <FilterSheet
        open={isSheetOpen}
        onClose={handleCloseSheet}
        onReset={handleReset}
        resultCount={resultCount}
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
