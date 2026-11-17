import type { JobStatusType } from '@shared/types';

import { FilterChips } from '@/components';

import { ALL_STATUSES_KEY, STATUS_CHIP_OPTIONS } from '../../constants';
import { getSelectedChip } from './helpers';
import styles from './styles.module.css';
import type { JobsStatusChipsPropsInterface } from './types';

/** One-tap status filter above the mobile list. */
export const JobsStatusChips = (props: JobsStatusChipsPropsInterface) => {
  const { value, onChange } = props;

  const handleChange = (next: string | null) => {
    onChange(next === ALL_STATUSES_KEY || next === null ? [] : [next as JobStatusType]);
  };

  return (
    <div className={styles.row} role="group" aria-label="Status">
      <FilterChips<string>
        isScrollable
        isRequired
        options={STATUS_CHIP_OPTIONS}
        value={getSelectedChip(value)}
        onChange={handleChange}
      />
    </div>
  );
};
