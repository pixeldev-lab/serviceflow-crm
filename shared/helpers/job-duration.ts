/** Estimates are rounded up to half an hour. */
const ESTIMATE_STEP_MINUTES = 30;

/** A crew's working day: a longer estimate is planned by hand. */
const MAX_ESTIMATE_MINUTES = 8 * 60;

/** Each unit after the first adds this part of the service's duration. */
const EXTRA_UNIT_SHARE = 1 / 6;

export interface DurationItemInterface {
  /** Typical duration of the service for its first unit. */
  durationMinutes: number;
  quantity: number;
}

/**
 * Estimated duration of a job from its services: the first unit of each service in full, every
 * further unit a sixth of it. `null` without services.
 */
export const estimateJobDuration = (items: DurationItemInterface[]): number | null => {
  if (items.length === 0) {
    return null;
  }

  const minutes = items.reduce(
    (sum, item) =>
      sum +
      item.durationMinutes +
      Math.max(0, item.quantity - 1) * Math.round(item.durationMinutes * EXTRA_UNIT_SHARE),
    0,
  );

  return Math.min(
    Math.ceil(minutes / ESTIMATE_STEP_MINUTES) * ESTIMATE_STEP_MINUTES,
    MAX_ESTIMATE_MINUTES,
  );
};
