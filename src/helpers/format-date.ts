const DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

const SHORT_DAY_FORMAT = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

const MONTH_YEAR_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const toDate = (value: string): Date =>
  new Date(value.length === 10 ? `${value}T00:00:00Z` : value);

/** "2026-11-10" or an ISO datetime → "Nov 10, 2026" (dates are UTC in the demo). */
export const formatDate = (value: string): string => DATE_FORMAT.format(toDate(value));

/** "2026-11-20" → "Thu, Nov 20", for short confirmations. */
export const formatShortDay = (value: string): string => SHORT_DAY_FORMAT.format(toDate(value));

/** → "Nov 2026". */
export const formatMonthYear = (value: string): string => MONTH_YEAR_FORMAT.format(toDate(value));

const DATE_TIME_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
});

/** ISO datetime → "Nov 24, 2026, 9:30 AM" (UTC, like all demo dates). */
export const formatDateTime = (value: string): string => DATE_TIME_FORMAT.format(toDate(value));
