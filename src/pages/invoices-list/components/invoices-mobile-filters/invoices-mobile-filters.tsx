import { getTodayUtc } from '@shared/helpers';
import type { InvoiceStatusType } from '@shared/types';
import { useState } from 'react';

import { FilterChips, FilterField, FilterSheet, MobileFilterBar } from '@/components';

import { NO_PAID_DATES, PAID_PRESETS, SORT_OPTIONS, STATUS_OPTIONS } from '../../constants';
import { getActivePaidPreset, toPaidDatesPatch, toStatusPatch } from '../../helpers';
import { getActiveChips, getSortKey } from './helpers';
import styles from './styles.module.css';
import type { InvoicesMobileFiltersPropsInterface } from './types';

const SORT_TAG_OPTIONS = SORT_OPTIONS.map((option) => ({
  value: option.key,
  label: option.label,
}));

const PAID_CHIP_OPTIONS = PAID_PRESETS.map((preset) => ({
  value: preset.key,
  label: preset.label,
}));

export const InvoicesMobileFilters = (props: InvoicesMobileFiltersPropsInterface) => {
  const { params, setParams, resultCount } = props;
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const today = getTodayUtc();
  const chips = getActiveChips(params, setParams);

  const handleSearch = (search: string) => {
    setParams({ search }, { replace: true });
  };

  const handleStatusChange = (status: InvoiceStatusType[]) => {
    setParams(toStatusPatch(status), { replace: true });
  };

  const handlePaidDatesChange = (key: string | null) => {
    const preset = PAID_PRESETS.find((candidate) => candidate.key === key);

    setParams(toPaidDatesPatch(preset?.getDates(today) ?? NO_PAID_DATES), { replace: true });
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
        <FilterField label="Payment date">
          <FilterChips<string>
            options={PAID_CHIP_OPTIONS}
            value={getActivePaidPreset(params, today)?.key ?? null}
            onChange={handlePaidDatesChange}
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
