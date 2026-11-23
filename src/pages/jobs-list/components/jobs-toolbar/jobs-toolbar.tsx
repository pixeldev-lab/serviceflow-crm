import type { JobPriorityType, JobStatusType } from '@shared/types';
import { Button, DatePicker, Select } from 'antd';
import type { Dayjs } from 'dayjs';

import { SearchInput } from '@/components';
import { fromDateValue, toDateValue } from '@/helpers';

import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../../constants';
import { getCrewOptions } from '../../helpers';
import styles from './styles.module.css';
import type { JobsToolbarPropsInterface } from './types';

export const JobsToolbar = (props: JobsToolbarPropsInterface) => {
  const { params, setParams, team, isStatusHidden, hasActiveFilters, onResetFilters } = props;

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

  return (
    <div className={styles.toolbar}>
      <SearchInput
        className={styles.search}
        value={params.search}
        onSearch={handleSearch}
        placeholder="Search jobs"
      />
      {!isStatusHidden && (
        <Select
          className={styles.select}
          mode="multiple"
          maxTagCount="responsive"
          value={params.status}
          onChange={handleStatusChange}
          options={STATUS_OPTIONS}
          placeholder="All statuses"
          allowClear
          aria-label="Status"
        />
      )}
      <Select
        className={styles.select}
        mode="multiple"
        maxTagCount="responsive"
        value={params.crewId}
        onChange={handleCrewChange}
        options={getCrewOptions(team)}
        placeholder="All crews"
        allowClear
        aria-label="Crew"
      />
      <Select
        className={styles.select}
        mode="multiple"
        maxTagCount="responsive"
        value={params.priority}
        onChange={handlePriorityChange}
        options={PRIORITY_OPTIONS}
        placeholder="Any priority"
        allowClear
        aria-label="Priority"
      />
      <DatePicker.RangePicker
        className={styles.dates}
        value={[toDateValue(params.dateFrom), toDateValue(params.dateTo)]}
        onChange={handleDatesChange}
        allowEmpty={[true, true]}
        format="MMM D, YYYY"
        aria-label="Scheduled date range"
      />
      {/* Its place is kept without filters, so the first one does not move the table down. */}
      <Button
        type="link"
        className={styles.clear}
        data-hidden={!hasActiveFilters || undefined}
        onClick={onResetFilters}
      >
        Clear filters
      </Button>
    </div>
  );
};
