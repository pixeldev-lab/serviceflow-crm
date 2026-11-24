import { useState } from 'react';

import { FilterChips, FilterField, FilterSheet, MobileFilterBar } from '@/components';

import { SORT_OPTIONS } from '../../constants';
import { JobsFilterFields } from '../jobs-filter-fields';
import { SHEET_FILTERS } from './constants';
import { getActiveChips, getSortKey } from './helpers';
import type { JobsMobileFiltersPropsInterface } from './types';

const SORT_CHIP_OPTIONS = SORT_OPTIONS.map((option) => ({
  value: option.key,
  label: option.label,
}));

export const JobsMobileFilters = (props: JobsMobileFiltersPropsInterface) => {
  const { params, setParams, team, resultCount, isCountLoading } = props;
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const chips = getActiveChips(params, setParams, team);

  const handleSearch = (search: string) => {
    setParams({ search }, { replace: true });
  };

  const handleSortChange = (key: string | null) => {
    const option = SORT_OPTIONS.find((candidate) => candidate.key === key);

    if (option) {
      setParams({ sortBy: option.sortBy, sortOrder: option.sortOrder }, { replace: true });
    }
  };

  const handleReset = () => {
    setParams(
      { crewId: [], priority: [], dateFrom: undefined, dateTo: undefined },
      { replace: true },
    );
  };

  const handleOpenSheet = () => {
    setIsSheetOpen(true);
  };

  const handleCloseSheet = () => {
    setIsSheetOpen(false);
  };

  return (
    <>
      <MobileFilterBar
        search={params.search}
        onSearch={handleSearch}
        searchLabel="Search jobs"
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
        <JobsFilterFields
          params={params}
          setParams={setParams}
          team={team}
          filters={SHEET_FILTERS}
        />
        <FilterField label="Sort by">
          <FilterChips<string>
            options={SORT_CHIP_OPTIONS}
            value={getSortKey(params)}
            onChange={handleSortChange}
            isRequired
          />
        </FilterField>
      </FilterSheet>
    </>
  );
};
