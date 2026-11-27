import type { JobPriorityType, JobStatusType } from '@shared/types';
import { Button, DatePicker } from 'antd';
import type { Dayjs } from 'dayjs';
import { useRef, useState } from 'react';

import { FiltersButton, FilterSheet, MultiSelectFilter, SearchInput } from '@/components';
import { TOUCH_DATE_RANGE_EXTRA_WIDTH } from '@/constants';
import { fromDateValue, getInlineFilterCount, toDateValue } from '@/helpers';
import { useCanHover, useElementWidth } from '@/hooks';

import {
  BOARD_FILTERS,
  LIST_FILTERS,
  PRIORITY_OPTIONS,
  SEARCH_DESCRIPTION,
  STATUS_OPTIONS,
} from '../../constants';
import { getCrewOptions, getResetPatch } from '../../helpers';
import { JobsFilterFields } from '../jobs-filter-fields';
import { BOARD_FILTER_STEPS, LIST_FILTER_STEPS } from './constants';
import { countActiveFilters } from './helpers';
import styles from './styles.module.css';
import type { JobsToolbarPropsInterface } from './types';

export const JobsToolbar = (props: JobsToolbarPropsInterface) => {
  const {
    params,
    setParams,
    team,
    isStatusHidden,
    resultCount,
    isCountLoading,
    hasActiveFilters,
    onResetFilters,
  } = props;
  const toolbarRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(toolbarRef);
  const canHover = useCanHover();
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const filters = isStatusHidden ? BOARD_FILTERS : LIST_FILTERS;
  const inlineCount = getInlineFilterCount(
    width,
    isStatusHidden ? BOARD_FILTER_STEPS : LIST_FILTER_STEPS,
    canHover ? 0 : TOUCH_DATE_RANGE_EXTRA_WIDTH,
  );
  const inlineFilters = filters.slice(0, inlineCount);
  const panelFilters = filters.slice(inlineCount);
  const panelCount = countActiveFilters(params, panelFilters);

  // The toolbar became wide enough for everything (a turned tablet).
  if (isPanelOpen && panelFilters.length === 0) {
    setIsPanelOpen(false);
  }

  const handleSearch = (search: string) => {
    setParams({ search }, { replace: true });
  };

  const handleStatusChange = (status: JobStatusType[]) => {
    setParams({ status });
  };

  const handleCrewChange = (crewId: string[]) => {
    setParams({ crewId });
  };

  const handlePriorityChange = (priority: JobPriorityType[]) => {
    setParams({ priority });
  };

  const handleDatesChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    setParams({ dateFrom: fromDateValue(dates?.[0]), dateTo: fromDateValue(dates?.[1]) });
  };

  const handleOpenPanel = () => {
    setIsPanelOpen(true);
  };

  const handleClosePanel = () => {
    setIsPanelOpen(false);
  };

  const handleResetPanel = () => {
    setParams(getResetPatch(panelFilters), { replace: true });
  };

  return (
    <div ref={toolbarRef} className={styles.toolbar}>
      <SearchInput
        className={styles.search}
        value={params.search}
        onSearch={handleSearch}
        label="Search jobs"
        description={SEARCH_DESCRIPTION}
      />
      {inlineFilters.includes('status') && (
        <MultiSelectFilter
          className={styles.select}
          value={params.status}
          onChange={handleStatusChange}
          options={STATUS_OPTIONS}
          placeholder="All statuses"
          aria-label="Status"
        />
      )}
      {inlineFilters.includes('crew') && (
        <MultiSelectFilter
          className={styles.select}
          value={params.crewId}
          onChange={handleCrewChange}
          options={getCrewOptions(team)}
          placeholder="All crews"
          aria-label="Crew"
        />
      )}
      {inlineFilters.includes('priority') && (
        <MultiSelectFilter
          className={styles.select}
          value={params.priority}
          onChange={handlePriorityChange}
          options={PRIORITY_OPTIONS}
          placeholder="Any priority"
          aria-label="Priority"
        />
      )}
      {inlineFilters.includes('dates') && (
        <DatePicker.RangePicker
          className={styles.dates}
          value={[toDateValue(params.dateFrom), toDateValue(params.dateTo)]}
          onChange={handleDatesChange}
          allowEmpty={[true, true]}
          format="MMM D, YYYY"
          aria-label="Scheduled date range"
        />
      )}
      {panelFilters.length > 0 && <FiltersButton count={panelCount} onClick={handleOpenPanel} />}
      {/* Its place is kept without filters, so the first one does not move the fields. */}
      <Button
        type="link"
        className={styles.clear}
        data-hidden={!hasActiveFilters || undefined}
        onClick={onResetFilters}
      >
        Clear filters
      </Button>
      <FilterSheet
        open={isPanelOpen}
        onClose={handleClosePanel}
        onReset={handleResetPanel}
        resultCount={resultCount}
        isCountLoading={isCountLoading}
        hasActiveFilters={panelCount > 0}
      >
        <JobsFilterFields
          params={params}
          setParams={setParams}
          team={team}
          filters={panelFilters}
          hasDateRange
        />
      </FilterSheet>
    </div>
  );
};
