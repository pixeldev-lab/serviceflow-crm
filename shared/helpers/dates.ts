/** Date helpers for `YYYY-MM-DD` strings; the demo works in UTC dates. */
const DAY_MS = 24 * 60 * 60 * 1000;

const toUtcDate = (date: string): Date => new Date(`${date}T00:00:00Z`);

const toDateString = (value: Date): string => value.toISOString().slice(0, 10);

/** Today's date in UTC. */
export const getTodayUtc = (): string => toDateString(new Date());

/** A real calendar date in `YYYY-MM-DD` form (rejects 2026-02-30). */
export const isValidDate = (date: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  !Number.isNaN(toUtcDate(date).getTime()) &&
  toDateString(toUtcDate(date)) === date;

export const addDays = (date: string, days: number): string =>
  toDateString(new Date(toUtcDate(date).getTime() + days * DAY_MS));

/** Monday of the week that contains the date (weeks start on Monday). */
export const getWeekStart = (date: string): string => {
  const weekday = toUtcDate(date).getUTCDay();

  return addDays(date, -((weekday + 6) % 7));
};

/** The seven dates of the week that starts on `weekStart`. */
export const getWeekDates = (weekStart: string): string[] =>
  Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));

/** First day of the month that contains the date. */
export const getMonthStart = (date: string): string => `${date.slice(0, 7)}-01`;

/** First day of the month `months` away from the month of the date (negative goes back). */
export const addMonths = (date: string, months: number): string => {
  const value = toUtcDate(getMonthStart(date));

  value.setUTCMonth(value.getUTCMonth() + months);

  return toDateString(value);
};
