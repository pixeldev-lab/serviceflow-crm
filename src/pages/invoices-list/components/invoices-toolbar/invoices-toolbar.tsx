import type { InvoiceStatusType } from '@shared/types';
import { Button, DatePicker } from 'antd';
import type { Dayjs } from 'dayjs';
import { useRef, useState } from 'react';

import { FiltersButton, FilterSheet, MultiSelectFilter, SearchInput } from '@/components';
import { TOUCH_DATE_RANGE_EXTRA_WIDTH } from '@/constants';
import { fromDateValue, getInlineFilterCount, toDateValue } from '@/helpers';
import { useCanHover, useElementWidth } from '@/hooks';

import { NO_PAID_DATES, SEARCH_DESCRIPTION, STATUS_OPTIONS } from '../../constants';
import { toPaidDatesPatch, toStatusPatch } from '../../helpers';
import { PaidDatesField } from '../paid-dates-field';
import { FILTER_STEPS } from './constants';
import styles from './styles.module.css';
import type { InvoicesToolbarPropsInterface } from './types';

export const InvoicesToolbar = (props: InvoicesToolbarPropsInterface) => {
  const { params, setParams, resultCount, isCountLoading, hasActiveFilters, onResetFilters } =
    props;
  const toolbarRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(toolbarRef);
  const canHover = useCanHover();
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const areDatesInline =
    getInlineFilterCount(width, FILTER_STEPS, canHover ? 0 : TOUCH_DATE_RANGE_EXTRA_WIDTH) > 1;
  const hasDates = Boolean(params.paidFrom ?? params.paidTo);

  // The toolbar became wide enough for everything (a turned tablet).
  if (isPanelOpen && areDatesInline) {
    setIsPanelOpen(false);
  }

  const handleSearch = (search: string) => {
    setParams({ search }, { replace: true });
  };

  const handleStatusChange = (status: InvoiceStatusType[]) => {
    setParams(toStatusPatch(status));
  };

  const handleDatesChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    setParams(
      toPaidDatesPatch({ paidFrom: fromDateValue(dates?.[0]), paidTo: fromDateValue(dates?.[1]) }),
    );
  };

  const handleOpenPanel = () => {
    setIsPanelOpen(true);
  };

  const handleClosePanel = () => {
    setIsPanelOpen(false);
  };

  const handleResetPanel = () => {
    setParams(toPaidDatesPatch(NO_PAID_DATES), { replace: true });
  };

  return (
    <div ref={toolbarRef} className={styles.toolbar}>
      <SearchInput
        className={styles.search}
        value={params.search}
        onSearch={handleSearch}
        label="Search invoices"
        description={SEARCH_DESCRIPTION}
      />
      <MultiSelectFilter
        className={styles.select}
        value={params.status}
        onChange={handleStatusChange}
        options={STATUS_OPTIONS}
        placeholder="All statuses"
        aria-label="Status"
      />
      {areDatesInline ? (
        <DatePicker.RangePicker
          className={styles.dates}
          value={[toDateValue(params.paidFrom), toDateValue(params.paidTo)]}
          onChange={handleDatesChange}
          allowEmpty={[true, true]}
          format="MMM D, YYYY"
          placeholder={['Paid from', 'Paid to']}
          aria-label="Payment date range"
        />
      ) : (
        <FiltersButton count={hasDates ? 1 : 0} onClick={handleOpenPanel} />
      )}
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
        hasActiveFilters={hasDates}
      >
        <PaidDatesField params={params} setParams={setParams} hasDateRange />
      </FilterSheet>
    </div>
  );
};
