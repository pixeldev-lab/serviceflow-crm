import type { InvoiceStatusType } from '@shared/types';
import { Button, DatePicker, Select } from 'antd';
import type { Dayjs } from 'dayjs';

import { SearchInput } from '@/components';
import { fromDateValue, toDateValue } from '@/helpers';

import { STATUS_OPTIONS } from '../../constants';
import { toPaidDatesPatch, toStatusPatch } from '../../helpers';
import styles from './styles.module.css';
import type { InvoicesToolbarPropsInterface } from './types';

export const InvoicesToolbar = (props: InvoicesToolbarPropsInterface) => {
  const { params, setParams, hasActiveFilters, onResetFilters } = props;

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

  return (
    <div className={styles.toolbar}>
      <SearchInput
        className={styles.search}
        value={params.search}
        onSearch={handleSearch}
        placeholder="Search invoice #, client or job #"
      />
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
      <DatePicker.RangePicker
        className={styles.dates}
        value={[toDateValue(params.paidFrom), toDateValue(params.paidTo)]}
        onChange={handleDatesChange}
        allowEmpty={[true, true]}
        format="MMM D, YYYY"
        placeholder={['Paid from', 'Paid to']}
        aria-label="Payment date range"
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
