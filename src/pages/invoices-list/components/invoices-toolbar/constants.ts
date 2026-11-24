import type { InlineFilterStepInterface } from '@/types';

/**
 * Status and payment dates; the dates are behind the Filters button on a shorter line. The sum of
 * the smallest widths in `styles.module.css` with "Clear filters" (88 px).
 */
export const FILTER_STEPS: InlineFilterStepInterface[] = [
  { minWidth: 720, count: 2 },
  { minWidth: 0, count: 1 },
];

/** From here the search field has room for the long placeholder. */
export const LONG_PLACEHOLDER_MIN_WIDTH = 880;
