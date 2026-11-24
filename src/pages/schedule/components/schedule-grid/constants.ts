/** Start time for a new job in an empty cell. */
export const DEFAULT_SLOT_START = '08:00';

/** A new job never starts later than this, even when the day is full. */
export const LATEST_SLOT_START = '18:00';

export const SLOT_STEP_MINUTES = 15;

/** Index of Saturday in a week that starts on Monday. */
export const WEEKEND_START_INDEX = 5;

export const UNASSIGNED_CELL_KEY = 'unassigned';

export const DRAG_INSTRUCTIONS =
  'To move a job with the keyboard, open its actions menu and choose Move to.';
