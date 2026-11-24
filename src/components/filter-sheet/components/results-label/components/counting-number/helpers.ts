import { COUNT_DURATION_MS, REDUCED_MOTION_QUERY } from './constants';

/** The number to show after `elapsed` ms: fast at first, slower towards the end. */
export const getCountAt = (from: number, to: number, elapsed: number): number => {
  const progress = Math.min(Math.max(elapsed / COUNT_DURATION_MS, 0), 1);

  return Math.round(from + (to - from) * (1 - (1 - progress) ** 3));
};

export const prefersReducedMotion = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;
