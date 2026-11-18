/** Start time for a new job in an empty cell. */
export const DEFAULT_SLOT_START = '08:00';

/** A new job never starts later than this, even when the day is full. */
export const LATEST_SLOT_START = '18:00';

export const SLOT_STEP_MINUTES = 15;

/** A click that moves less than this stays a click (opens the job). */
export const MOUSE_DRAG_DISTANCE = 6;

/** Touch needs a long press, so a swipe still scrolls the grid. */
export const TOUCH_DRAG_DELAY_MS = 250;
export const TOUCH_DRAG_TOLERANCE = 8;

export const UNASSIGNED_CELL_KEY = 'unassigned';

export const DRAG_INSTRUCTIONS =
  'To move a job with the keyboard, open its actions menu and choose Move to.';
