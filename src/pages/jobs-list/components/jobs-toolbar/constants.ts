import type { InlineFilterStepInterface } from '@/types';

import type { JobsFilterKeyType, JobsPanelFilterKeyType } from '../../types';

/** Most used first: the last ones go to the panel when the line is too short. */
export const LIST_FILTERS: JobsFilterKeyType[] = ['status', 'crew', 'priority', 'dates'];

/** The board columns are the statuses. */
export const BOARD_FILTERS: JobsPanelFilterKeyType[] = ['crew', 'priority', 'dates'];

/**
 * Sums of the smallest widths in `styles.module.css`, with "Clear filters" (88 px) and, unless
 * every filter is shown, the Filters button (95 px). Three filters of the list would fit from
 * 915 px, but then the panel would hold the dates alone: priority goes there too.
 */
export const LIST_FILTER_STEPS: InlineFilterStepInterface[] = [
  { minWidth: 1080, count: 4 },
  { minWidth: 728, count: 2 },
  { minWidth: 0, count: 1 },
];

export const BOARD_FILTER_STEPS: InlineFilterStepInterface[] = [
  { minWidth: 888, count: 3 },
  { minWidth: 728, count: 2 },
  { minWidth: 0, count: 1 },
];
