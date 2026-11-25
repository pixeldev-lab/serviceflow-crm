import { COUNT_DURATION_MS } from './constants';

/** The number to show after `elapsed` ms: fast at first, slower towards the end. */
export const getCountAt = (from: number, to: number, elapsed: number): number => {
  const progress = Math.min(Math.max(elapsed / COUNT_DURATION_MS, 0), 1);

  return Math.round(from + (to - from) * (1 - (1 - progress) ** 3));
};
