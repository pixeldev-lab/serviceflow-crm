import { JOB_LIMITS } from '@shared/schemas';

import { formatDuration } from '@/helpers';

/** 15 minutes to 10 hours in 15-minute steps (jobs and catalog services). */
export const DURATION_OPTIONS = Array.from(
  {
    length:
      (JOB_LIMITS.maxDurationMinutes - JOB_LIMITS.minDurationMinutes) /
        JOB_LIMITS.durationStepMinutes +
      1,
  },
  (_, index) => {
    const minutes = JOB_LIMITS.minDurationMinutes + index * JOB_LIMITS.durationStepMinutes;

    return { value: minutes, label: formatDuration(minutes) };
  },
);
