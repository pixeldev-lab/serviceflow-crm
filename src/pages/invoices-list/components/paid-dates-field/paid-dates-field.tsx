import { getTodayUtc } from '@shared/helpers';
import { DatePicker } from 'antd';
import type { Dayjs } from 'dayjs';

import { FilterChips, FilterField } from '@/components';
import { fromDateValue, toDateValue } from '@/helpers';

import { NO_PAID_DATES, PAID_PRESETS } from '../../constants';
import { getActivePaidPreset, toPaidDatesPatch } from '../../helpers';
import type { PaidDatesFieldPropsInterface } from './types';

const PAID_CHIP_OPTIONS = PAID_PRESETS.map((preset) => ({
  value: preset.key,
  label: preset.label,
}));

/** Payment dates in the filter sheet (phones) and in the filter panel next to the toolbar. */
export const PaidDatesField = (props: PaidDatesFieldPropsInterface) => {
  const { params, setParams, hasDateRange = false } = props;
  const today = getTodayUtc();

  const handlePresetChange = (key: string | null) => {
    const preset = PAID_PRESETS.find((candidate) => candidate.key === key);

    setParams(toPaidDatesPatch(preset?.getDates(today) ?? NO_PAID_DATES), { replace: true });
  };

  const handleDatesChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    setParams(
      toPaidDatesPatch({ paidFrom: fromDateValue(dates?.[0]), paidTo: fromDateValue(dates?.[1]) }),
      { replace: true },
    );
  };

  return (
    <FilterField label="Payment date">
      <FilterChips<string>
        options={PAID_CHIP_OPTIONS}
        value={getActivePaidPreset(params, today)?.key ?? null}
        onChange={handlePresetChange}
      />
      {hasDateRange && (
        <DatePicker.RangePicker
          value={[toDateValue(params.paidFrom), toDateValue(params.paidTo)]}
          onChange={handleDatesChange}
          allowEmpty={[true, true]}
          format="MMM D, YYYY"
          placeholder={['Paid from', 'Paid to']}
          aria-label="Payment date range"
        />
      )}
    </FilterField>
  );
};
