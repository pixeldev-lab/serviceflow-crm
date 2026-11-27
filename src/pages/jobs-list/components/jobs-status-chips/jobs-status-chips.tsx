import type { JobStatusType } from '@shared/types';
import { useLayoutEffect, useRef } from 'react';

import { FilterChips } from '@/components';

import { ALL_STATUSES_KEY, STATUS_CHIP_OPTIONS } from '../../constants';
import { CHECKED_CHIP_SELECTOR, ROW_EDGE_PX } from './constants';
import { getScrollLeftToShow, getSelectedChip } from './helpers';
import styles from './styles.module.css';
import type { JobsStatusChipsPropsInterface } from './types';

/** One-tap status filter above the mobile list. */
export const JobsStatusChips = (props: JobsStatusChipsPropsInterface) => {
  const { value, onChange } = props;
  const rowRef = useRef<HTMLDivElement>(null);
  const selectedChip = getSelectedChip(value);

  // A list opened by a link (e.g. Completed from the dashboard) shows its chip; a chip tapped on
  // screen is already visible, so the row stays put.
  useLayoutEffect(() => {
    const row = rowRef.current;
    const chip = row?.querySelector<HTMLElement>(CHECKED_CHIP_SELECTOR);

    if (!row || !chip) {
      return;
    }

    const rowLeft = row.getBoundingClientRect().left;
    const chipRect = chip.getBoundingClientRect();
    const scrollLeft = getScrollLeftToShow(
      { left: chipRect.left - rowLeft + row.scrollLeft, width: chipRect.width },
      { scrollLeft: row.scrollLeft, width: row.clientWidth, edge: ROW_EDGE_PX },
    );

    if (scrollLeft !== null) {
      row.scrollLeft = scrollLeft;
    }
  }, [selectedChip]);

  const handleChange = (next: string | null) => {
    onChange(next === ALL_STATUSES_KEY || next === null ? [] : [next as JobStatusType]);
  };

  return (
    <div ref={rowRef} className={styles.row} role="group" aria-label="Status">
      <FilterChips<string>
        isScrollable
        isRequired
        options={STATUS_CHIP_OPTIONS}
        value={selectedChip}
        onChange={handleChange}
      />
    </div>
  );
};
