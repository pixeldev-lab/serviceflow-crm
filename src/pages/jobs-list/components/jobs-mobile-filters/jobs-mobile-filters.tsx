import type { JobPriorityType } from '@shared/types';
import { useState } from 'react';

import { FilterChips, FilterField, FilterSheet, MobileFilterBar } from '@/components';

import { DATE_PRESETS, PRIORITY_OPTIONS, SORT_OPTIONS } from '../../constants';
import { getActivePreset, getCrewOptions, toPresetRange } from '../../helpers';
import { getActiveChips, getSortKey } from './helpers';
import type { JobsMobileFiltersPropsInterface } from './types';

const SORT_CHIP_OPTIONS = SORT_OPTIONS.map((option) => ({
  value: option.key,
  label: option.label,
}));
const DATE_CHIP_OPTIONS = DATE_PRESETS.map((preset) => ({
  value: preset.key,
  label: preset.label,
}));

export const JobsMobileFilters = (props: JobsMobileFiltersPropsInterface) => {
  const { params, setParams, team, resultCount } = props;
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const chips = getActiveChips(params, setParams, team);

  const handleSearch = (search: string) => {
    setParams({ search }, { replace: true });
  };

  const handleCrewChange = (crewId: string[]) => {
    setParams({ crewId }, { replace: true });
  };

  const handlePriorityChange = (priority: JobPriorityType[]) => {
    setParams({ priority }, { replace: true });
  };

  const handleDateChange = (key: string | null) => {
    const preset = DATE_PRESETS.find((candidate) => candidate.key === key);

    setParams(preset ? toPresetRange(preset) : { dateFrom: undefined, dateTo: undefined }, {
      replace: true,
    });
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
        searchPlaceholder="Search jobs"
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
        <FilterField label="Crew">
          <FilterChips<string>
            isMultiple
            options={getCrewOptions(team)}
            value={params.crewId}
            onChange={handleCrewChange}
          />
        </FilterField>
        <FilterField label="Priority">
          <FilterChips<JobPriorityType>
            isMultiple
            options={PRIORITY_OPTIONS}
            value={params.priority}
            onChange={handlePriorityChange}
          />
        </FilterField>
        <FilterField label="Date">
          <FilterChips<string>
            options={DATE_CHIP_OPTIONS}
            value={getActivePreset(params)?.key ?? null}
            onChange={handleDateChange}
          />
        </FilterField>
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
