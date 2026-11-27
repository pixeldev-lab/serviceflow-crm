import type { InlineFilterStepInterface } from '@/types';

/**
 * Sums of the smallest widths in `styles.module.css`, with "Clear filters" (88 px) and, unless
 * every filter is shown, the Filters button (95 px). The list's invoice filter is always in the
 * panel, so the Filters button is always there. Three filters would fit from 915 px, but the
 * search would shrink to its minimum: priority stays in the panel until all four fit.
 */
export const LIST_FILTER_STEPS: InlineFilterStepInterface[] = [
  { minWidth: 1183, count: 4 },
  { minWidth: 728, count: 2 },
  { minWidth: 0, count: 1 },
];

export const BOARD_FILTER_STEPS: InlineFilterStepInterface[] = [
  { minWidth: 888, count: 3 },
  { minWidth: 728, count: 2 },
  { minWidth: 0, count: 1 },
];
