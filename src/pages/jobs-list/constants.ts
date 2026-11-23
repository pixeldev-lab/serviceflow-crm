import { JOB_PRIORITIES, JOB_STATUSES } from '@shared/constants';

import { JOB_PRIORITY_LABELS, JOB_STATUS_LABELS } from '@/constants';

import type { DatePresetInterface, JobsSortOptionInterface } from './types';

/** The board (and its drag library) loads only when it is opened. */
export const JOBS_BOARD_LOADER = () => import('./components/jobs-board');

/** Smallest board; in shorter windows the page scrolls instead. */
export const MIN_BOARD_HEIGHT = 360;

/** The board chunk is fetched when the browser is idle after the page, at the latest after this. */
export const JOBS_BOARD_PRELOAD_TIMEOUT_MS = 3000;

export const STATUS_OPTIONS = JOB_STATUSES.map((status) => ({
  value: status,
  label: JOB_STATUS_LABELS[status],
}));

export const PRIORITY_OPTIONS = JOB_PRIORITIES.map((priority) => ({
  value: priority,
  label: JOB_PRIORITY_LABELS[priority],
}));

/** "All" for the mobile status chip row. */
export const ALL_STATUSES_KEY = 'all';

export const STATUS_CHIP_OPTIONS = [{ value: ALL_STATUSES_KEY, label: 'All' }, ...STATUS_OPTIONS];

export const UNASSIGNED_LABEL = 'Unassigned';

/** Sorting on mobile, where there are no column headers. */
export const SORT_OPTIONS: JobsSortOptionInterface[] = [
  { key: 'open-first', label: 'Open first', sortBy: 'openFirst', sortOrder: 'desc' },
  { key: 'date-asc', label: 'Earliest date', sortBy: 'scheduledDate', sortOrder: 'asc' },
  { key: 'date-desc', label: 'Latest date', sortBy: 'scheduledDate', sortOrder: 'desc' },
  { key: 'total-desc', label: 'Highest value', sortBy: 'totalCents', sortOrder: 'desc' },
  { key: 'priority-desc', label: 'Priority', sortBy: 'priority', sortOrder: 'desc' },
  { key: 'client-asc', label: 'Client A–Z', sortBy: 'clientName', sortOrder: 'asc' },
];

/** Date ranges on mobile, where a range picker is awkward. */
export const DATE_PRESETS: DatePresetInterface[] = [
  { key: 'today', label: 'Today', fromDays: 0, toDays: 0 },
  { key: 'next-7', label: 'Next 7 days', fromDays: 0, toDays: 7 },
  { key: 'last-30', label: 'Last 30 days', fromDays: -30, toDays: 0 },
  { key: 'upcoming', label: 'Upcoming', fromDays: 1, toDays: null },
];

/** Fixed columns take ~785px (with the checkbox); the job title gets at least ~200px. */
export const TABLE_MIN_WIDTH = 910;
