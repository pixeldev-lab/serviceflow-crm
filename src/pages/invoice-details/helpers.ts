import { getTodayUtc } from '@shared/helpers';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days from today to the date (negative when the date has passed); UTC dates. */
export const getDaysFromToday = (date: string): number =>
  Math.round(
    (new Date(`${date}T00:00:00Z`).getTime() - new Date(`${getTodayUtc()}T00:00:00Z`).getTime()) /
      DAY_MS,
  );
