import { useState } from 'react';

import { CompactFilterBar, FilterChips, FilterField, FilterSheet } from '@/components';
import { useFormFactor } from '@/hooks';

import { BOARD_FILTERS, LIST_FILTERS, SEARCH_DESCRIPTION, SORT_OPTIONS } from '../../constants';
import { getResetPatch } from '../../helpers';
import { JobsFilterFields } from '../jobs-filter-fields';
import { PHONE_FILTERS } from './constants';
import { getActiveChips, getSortKey } from './helpers';
import type { JobsCompactFiltersPropsInterface } from './types';

const SORT_CHIP_OPTIONS = SORT_OPTIONS.map((option) => ({
  value: option.key,
  label: option.label,
}));

/** Phones and tablets: every filter is behind the Filters button. */
export const JobsCompactFilters = (props: JobsCompactFiltersPropsInterface) => {
  const { params, setParams, team, isStatusHidden, resultCount, isCountLoading } = props;
  const { isMobile } = useFormFactor();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const tabletFilters = isStatusHidden ? BOARD_FILTERS : LIST_FILTERS;
  const filters = isMobile ? PHONE_FILTERS : tabletFilters;
  const chips = getActiveChips(params, setParams, team, filters);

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
    setParams(getResetPatch(filters), { replace: true });
  };

  const handleOpenSheet = () => {
    setIsSheetOpen(true);
  };

  const handleCloseSheet = () => {
    setIsSheetOpen(false);
  };

  return (
    <>
      <CompactFilterBar
        search={params.search}
        onSearch={handleSearch}
        searchLabel="Search jobs"
        searchDescription={SEARCH_DESCRIPTION}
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
          filters={filters}
          hasDateRange={!isMobile}
        />
        {/* The table sorts by its headers. */}
        {isMobile && (
          <FilterField label="Sort by">
            <FilterChips<string>
              options={SORT_CHIP_OPTIONS}
              value={getSortKey(params)}
              onChange={handleSortChange}
              isRequired
            />
          </FilterField>
        )}
      </FilterSheet>
    </>
  );
};
