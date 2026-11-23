import type { JobStatusType } from '@shared/types';

/** A click that moves less than this stays a click (opens the job). */
export const MOUSE_DRAG_DISTANCE = 6;

/** Touch needs a long press, so a swipe still scrolls the columns. */
export const TOUCH_DRAG_DELAY_MS = 250;
export const TOUCH_DRAG_TOLERANCE = 8;

export const CANCELLED_TOGGLE_ID = 'board-cancelled-toggle';

export const DRAG_INSTRUCTIONS =
  'To change the status with the keyboard, use the status button on the card.';

export const EMPTY_COLUMN_LABELS: Record<JobStatusType, string> = {
  new: 'No new jobs',
  scheduled: 'No scheduled jobs',
  in_progress: 'No jobs in progress',
  completed: 'No completed jobs',
  cancelled: 'No cancelled jobs',
};
