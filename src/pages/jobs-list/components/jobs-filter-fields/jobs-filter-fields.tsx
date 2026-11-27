import type { JobInvoiceFilterType, JobPriorityType, JobStatusType } from '@shared/types';
import { DatePicker } from 'antd';
import type { Dayjs } from 'dayjs';

import { FilterChips, FilterField } from '@/components';
import { fromDateValue, toDateValue } from '@/helpers';

import { DATE_PRESETS, INVOICE_OPTIONS, PRIORITY_OPTIONS, STATUS_OPTIONS } from '../../constants';
import { getActivePreset, getCrewOptions, toPresetRange } from '../../helpers';
import type { JobsFilterFieldsPropsInterface } from './types';

const DATE_CHIP_OPTIONS = DATE_PRESETS.map((preset) => ({
  value: preset.key,
  label: preset.label,
}));

/** Fields of the filter sheet (phones) and of the filter panel next to the toolbar. */
export const JobsFilterFields = (props: JobsFilterFieldsPropsInterface) => {
  const { params, setParams, team, filters, hasDateRange = false } = props;

  const handleStatusChange = (status: JobStatusType[]) => {
    setParams({ status }, { replace: true });
  };

  const handleCrewChange = (crewId: string[]) => {
    setParams({ crewId }, { replace: true });
  };

  const handlePriorityChange = (priority: JobPriorityType[]) => {
    setParams({ priority }, { replace: true });
  };

  const handlePresetChange = (key: string | null) => {
    const preset = DATE_PRESETS.find((candidate) => candidate.key === key);

    setParams(preset ? toPresetRange(preset) : { dateFrom: undefined, dateTo: undefined }, {
      replace: true,
    });
  };

  const handleInvoiceChange = (invoice: JobInvoiceFilterType | null) => {
    setParams({ invoice: invoice ?? undefined }, { replace: true });
  };

  const handleDatesChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    setParams(
      { dateFrom: fromDateValue(dates?.[0]), dateTo: fromDateValue(dates?.[1]) },
      { replace: true },
    );
  };

  return (
    <>
      {filters.includes('status') && (
        <FilterField label="Status">
          <FilterChips<JobStatusType>
            isMultiple
            options={STATUS_OPTIONS}
            value={params.status}
            onChange={handleStatusChange}
          />
        </FilterField>
      )}
      {filters.includes('crew') && (
        <FilterField label="Crew">
          <FilterChips<string>
            isMultiple
            options={getCrewOptions(team)}
            value={params.crewId}
            onChange={handleCrewChange}
          />
        </FilterField>
      )}
      {filters.includes('priority') && (
        <FilterField label="Priority">
          <FilterChips<JobPriorityType>
            isMultiple
            options={PRIORITY_OPTIONS}
            value={params.priority}
            onChange={handlePriorityChange}
          />
        </FilterField>
      )}
      {filters.includes('dates') && (
        <FilterField label="Date">
          <FilterChips<string>
            options={DATE_CHIP_OPTIONS}
            value={getActivePreset(params)?.key ?? null}
            onChange={handlePresetChange}
          />
          {hasDateRange && (
            <DatePicker.RangePicker
              value={[toDateValue(params.dateFrom), toDateValue(params.dateTo)]}
              onChange={handleDatesChange}
              allowEmpty={[true, true]}
              format="MMM D, YYYY"
              aria-label="Scheduled date range"
            />
          )}
        </FilterField>
      )}
      {filters.includes('invoice') && (
        <FilterField label="Invoice">
          <FilterChips<JobInvoiceFilterType>
            options={INVOICE_OPTIONS}
            value={params.invoice ?? null}
            onChange={handleInvoiceChange}
          />
        </FilterField>
      )}
    </>
  );
};
