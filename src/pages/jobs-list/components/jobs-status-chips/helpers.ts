import type { JobStatusType } from '@shared/types';

import { ALL_STATUSES_KEY } from '../../constants';
import type { ChipSpanInterface, RowViewInterface } from './types';

/** "All" for no filter, the status for one; several statuses (from a shared link) select none. */
export const getSelectedChip = (statuses: JobStatusType[]): string | null => {
  if (statuses.length === 0) {
    return ALL_STATUSES_KEY;
  }

  return statuses.length === 1 ? (statuses[0] ?? null) : null;
};

/**
 * Where the row has to scroll so a chip at `left`…`left + width` (row content coordinates) is
 * fully visible with `edge` px beside it; null when it already is.
 */
export const getScrollLeftToShow = (
  chip: ChipSpanInterface,
  row: RowViewInterface,
): number | null => {
  const start = chip.left - row.edge;
  const end = chip.left + chip.width + row.edge;

  if (start < row.scrollLeft) {
    return Math.max(0, start);
  }

  if (end > row.scrollLeft + row.width) {
    return end - row.width;
  }

  return null;
};
