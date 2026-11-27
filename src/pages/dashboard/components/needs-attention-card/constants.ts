import type { JobStatusType } from '@shared/types';

/** Work still to be done, as the dashboard counts it. */
export const OPEN_STATUSES: JobStatusType[] = ['new', 'scheduled', 'in_progress'];

export const DAY_MS = 24 * 60 * 60 * 1000;
