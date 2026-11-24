import type { InlineFilterStepInterface } from '@/types';

/** How many filters the toolbar shows itself. Steps go from the widest; 0 is not measured yet. */
export const getInlineFilterCount = (width: number, steps: InlineFilterStepInterface[]): number =>
  steps.find((step) => width === 0 || width >= step.minWidth)?.count ?? 0;
