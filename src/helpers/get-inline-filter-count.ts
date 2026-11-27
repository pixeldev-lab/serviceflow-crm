import type { InlineFilterStepInterface } from '@/types';

/**
 * How many filters the toolbar shows itself. Steps go from the widest; 0 is not measured yet.
 * `extraWidth` is room the fields take beyond the steps' sums (the date range on touch screens).
 */
export const getInlineFilterCount = (
  width: number,
  steps: InlineFilterStepInterface[],
  extraWidth = 0,
): number => steps.find((step) => width === 0 || width - extraWidth >= step.minWidth)?.count ?? 0;
