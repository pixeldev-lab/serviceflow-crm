import type { JobStatusType } from '@shared/types';

/** Statuses counted as "open" by the workload endpoint. */
export const OPEN_JOB_STATUSES: JobStatusType[] = ['new', 'scheduled', 'in_progress'];
