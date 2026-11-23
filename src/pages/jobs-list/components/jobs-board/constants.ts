import type { JobStatusType } from '@shared/types';

export const CANCELLED_TOGGLE_ID = 'board-cancelled-toggle';

/** How long a moved card may take to appear in its new column and get the focus. */
export const FOCUS_REQUEST_MS = 1000;

/** Longer than the close animation of a dialog, which holds the focus until it ends. */
export const DIALOG_CLOSE_MS = 500;

export const DRAG_INSTRUCTIONS =
  'To change the status with the keyboard, use the status button on the card.';

export const EMPTY_COLUMN_LABELS: Record<JobStatusType, string> = {
  new: 'No new jobs',
  scheduled: 'No scheduled jobs',
  in_progress: 'No jobs in progress',
  completed: 'No completed jobs',
  cancelled: 'No cancelled jobs',
};
