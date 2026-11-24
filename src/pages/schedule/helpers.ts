import { getTodayUtc, toSearchParams } from '@shared/helpers';
import { scheduleQuerySchema, UNASSIGNED_CREW_ID } from '@shared/schemas';
import type { JobListItemInterface, ScheduleInterface } from '@shared/types';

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

/** "1 unassigned" — the app's name for jobs without a crew. */
export const formatUnassignedCount = (count: number): string => `${count} unassigned`;

/** Job form prefilled with the slot: `/jobs/new?date=…&time=…&crewId=…` (a null crew is Unassigned). */
export const buildNewJobPath = (options: NewJobPathOptionsInterface): string => {
  const { date, crewId, time } = options;
  const query = toSearchParams({
    date,
    time,
    crewId: crewId === null ? UNASSIGNED_CREW_ID : crewId,
  }).toString();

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

/** Id of a grid card's link, so the toolbar can lead to it. */
export const getScheduleCardId = (jobId: string): string => `schedule-card-${jobId}`;

/** Id of a job's "⋯" button (grid and agenda), where the focus returns after "Move to…". */
export const getJobActionsId = (jobId: string): string => `schedule-job-actions-${jobId}`;

/** Brings the whole grid row of the job into view and focuses its card. */
export const focusScheduleCard = (jobId: string): void => {
  const card = document.getElementById(getScheduleCardId(jobId));

  card?.closest('tr')?.scrollIntoView({ block: 'nearest' });
  card?.focus();
};

export const countJobsByDate = (jobs: JobListItemInterface[]): Record<string, number> =>
  jobs.reduce<Record<string, number>>((counts, job) => {
    counts[job.scheduledDate] = (counts[job.scheduledDate] ?? 0) + 1;

    return counts;
  }, {});
