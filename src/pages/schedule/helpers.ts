import {
  findScheduleOverlaps,
  getMovedJobStatus,
  getTodayUtc,
  toSearchParams,
} from '@shared/helpers';
import { scheduleQuerySchema } from '@shared/schemas';
import type {
  JobListItemInterface,
  ScheduleConflictInterface,
  ScheduleInterface,
} from '@shared/types';

import type { MoveJobVariablesInterface } from '@/api';
import { formatShortDay } from '@/helpers';
import type { ScheduleOverlapInterface } from '@/hooks';
import { ROUTE_PATHS } from '@/navigation/route-paths';

import { DAY_LABEL_FORMAT, DAY_NUMBER_FORMAT, MONTH_DAY_FORMAT, WEEKDAY_FORMAT } from './constants';
import type { NewJobPathOptionsInterface } from './types';

const toDate = (date: string): Date => new Date(`${date}T00:00:00Z`);

/** The day selected in the URL (`?date=`), today when it is missing or invalid. */
export const getSelectedDate = (searchParams: URLSearchParams): string =>
  scheduleQuerySchema.parse(Object.fromEntries(searchParams)).date ?? getTodayUtc();

/** "Mon" */
export const formatWeekday = (date: string): string => WEEKDAY_FORMAT.format(toDate(date));

/** "16" */
export const formatDayNumber = (date: string): string => DAY_NUMBER_FORMAT.format(toDate(date));

/** "Monday, November 16" — for labels read by screen readers and agenda headings. */
export const formatDayLabel = (date: string): string => DAY_LABEL_FORMAT.format(toDate(date));

/** "Nov 16 – 22, 2026", "Nov 30 – Dec 6, 2026", "Dec 28, 2026 – Jan 3, 2027". */
export const formatWeekRange = (weekStart: string, weekEnd: string): string => {
  const [startYear, startMonth] = weekStart.split('-');
  const [endYear, endMonth] = weekEnd.split('-');
  const start = MONTH_DAY_FORMAT.format(toDate(weekStart));

  if (startYear !== endYear) {
    return `${start}, ${startYear} – ${MONTH_DAY_FORMAT.format(toDate(weekEnd))}, ${endYear}`;
  }

  const end =
    startMonth === endMonth ? formatDayNumber(weekEnd) : MONTH_DAY_FORMAT.format(toDate(weekEnd));

  return `${start} – ${end}, ${endYear}`;
};

/** Job form prefilled with the slot: `/jobs/new?date=…&time=…&crewId=…`. */
export const buildNewJobPath = (options: NewJobPathOptionsInterface): string => {
  const { date, crewId, time } = options;
  const query = toSearchParams({ date, time, crewId: crewId ?? undefined }).toString();

  return `${ROUTE_PATHS.jobNew}?${query}`;
};

/** All jobs of the week (every crew and unassigned) in time order. */
export const getScheduleJobs = (schedule: ScheduleInterface): JobListItemInterface[] =>
  [...schedule.crews.flatMap((crew) => crew.jobs), ...schedule.unassignedJobs].sort(
    (first, second) =>
      first.scheduledDate.localeCompare(second.scheduledDate) ||
      first.startTime.localeCompare(second.startTime) ||
      first.number - second.number,
  );

export const countJobsByDate = (jobs: JobListItemInterface[]): Record<string, number> =>
  jobs.reduce<Record<string, number>>((counts, job) => {
    counts[job.scheduledDate] = (counts[job.scheduledDate] ?? 0) + 1;

    return counts;
  }, {});

/** "Job #1162 scheduled for Mon, Nov 23 · Maple Crew." — the activity feed uses the same words. */
export const getMoveConfirmation = (variables: MoveJobVariablesInterface): string => {
  const { job, scheduledDate, crew } = variables;
  const verb =
    getMovedJobStatus(job.status, crew?.id ?? null) === job.status ? 'moved to' : 'scheduled for';

  return `Job #${job.number} ${verb} ${formatShortDay(scheduledDate)} · ${crew?.name ?? 'Unassigned'}.`;
};

const toScheduleConflict = (job: JobListItemInterface): ScheduleConflictInterface => ({
  id: job.id,
  number: job.number,
  clientName: job.clientName,
  title: job.title,
  startTime: job.startTime,
  durationMinutes: job.durationMinutes,
});

/**
 * Jobs of the target crew that the moved job would overlap, from the cached week of the target
 * day; none when that week is not cached (the server still checks).
 */
export const findMoveOverlaps = (
  schedule: ScheduleInterface | undefined,
  variables: MoveJobVariablesInterface,
): ScheduleConflictInterface[] => {
  const { job, scheduledDate, crew } = variables;

  if (!schedule || !crew) {
    return [];
  }

  const slot = {
    id: job.id,
    crewId: crew.id,
    scheduledDate,
    startTime: job.startTime,
    durationMinutes: job.durationMinutes,
  };

  return findScheduleOverlaps(slot, getScheduleJobs(schedule)).map(toScheduleConflict);
};

export const toMoveOverlap = (
  variables: MoveJobVariablesInterface,
  conflicts: ScheduleConflictInterface[],
): ScheduleOverlapInterface => ({
  crewName: variables.crew?.name ?? null,
  scheduledDate: variables.scheduledDate,
  startTime: variables.job.startTime,
  durationMinutes: variables.job.durationMinutes,
  conflicts,
});
