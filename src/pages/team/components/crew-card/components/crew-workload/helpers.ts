import { CREW_DAY_CAPACITY_MINUTES } from '@shared/constants';
import type { CrewWorkloadDayInterface } from '@shared/types';

import { buildListPath, formatDuration, pluralize } from '@/helpers';
import { ROUTE_PATHS } from '@/navigation/route-paths';

import { OPEN_JOB_STATUSES } from './constants';

const WEEKDAY_SHORT_FORMAT = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  timeZone: 'UTC',
});

const DAY_LONG_FORMAT = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

const toUtcDate = (date: string): Date => new Date(`${date}T00:00:00Z`);

/** 270 → "4.5h", 480 → "8h" (compact, for the bars and the weekly total). */
export const formatHours = (minutes: number): string => `${Math.round((minutes / 60) * 10) / 10}h`;

/** "2026-11-16" → "Mon". */
export const formatWeekday = (date: string): string => WEEKDAY_SHORT_FORMAT.format(toUtcDate(date));

/** Bar height in percent of a full working day, capped at 100. */
export const getBarHeight = (minutes: number): number =>
  Math.min(100, Math.round((minutes / CREW_DAY_CAPACITY_MINUTES) * 100));

/** Booked share of the week's capacity in percent. */
export const getUtilization = (bookedMinutes: number, capacityMinutes: number): number =>
  capacityMinutes > 0 ? Math.round((bookedMinutes / capacityMinutes) * 100) : 0;

/** Screen reader text of one day: "Monday, November 16, today: 4h 30m booked, 2 jobs". */
export const getDayLabel = (day: CrewWorkloadDayInterface, today: string): string => {
  const name = `${DAY_LONG_FORMAT.format(toUtcDate(day.date))}${day.date === today ? ', today' : ''}`;

  if (day.minutes === 0) {
    return `${name}: nothing booked`;
  }

  const over = day.minutes > day.capacityMinutes ? ', over capacity' : '';

  return `${name}: ${formatDuration(day.minutes)} booked, ${pluralize(day.jobCount, 'job')}${over}`;
};

/** Jobs list with the crew's new, scheduled and in-progress jobs. */
export const buildOpenJobsPath = (crewId: string): string =>
  buildListPath(ROUTE_PATHS.jobs, { crewId: [crewId], status: OPEN_JOB_STATUSES });

/** Jobs list with the crew's jobs completed from `since` to `today`. */
export const buildCompletedJobsPath = (crewId: string, since: string, today: string): string =>
  buildListPath(ROUTE_PATHS.jobs, {
    crewId: [crewId],
    status: ['completed'],
    dateFrom: since,
    dateTo: today,
  });
