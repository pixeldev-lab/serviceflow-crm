import type { JobStatusType, SortOrderType } from '@shared/types';

export const INFINITE_PAGE_SIZE = 20;

/** Prefix of moves and status changes: changes that show at once and refetch when they settle. */
export const CHANGE_JOB_MUTATION_KEY = ['jobs'] as const;

export const MOVE_JOB_MUTATION_KEY = ['jobs', 'move'] as const;

/** Status changes share a key, so a page can wait for the change of one job to be saved. */
export const CHANGE_JOB_STATUS_MUTATION_KEY = ['jobs', 'status'] as const;

/** Board columns: open jobs start with the nearest day, finished ones with the latest. */
export const BOARD_SORT_ORDERS: Record<JobStatusType, SortOrderType> = {
  new: 'asc',
  scheduled: 'asc',
  in_progress: 'asc',
  completed: 'desc',
  cancelled: 'desc',
};
