import {
  AVERAGE_JOB_VALUE_DAYS,
  COMPARED_MONTHS,
  MAX_JOB_VALUE_GROWTH,
  MAX_OVERDUE_INVOICES,
  MAX_REVENUE_GROWTH,
  MIN_GROWTH,
  MIN_OVERDUE_INVOICES,
  MINUTES_PER_DAY,
  RATED_FROM_DAY_OF_MONTH,
  RATED_VISIT_DAYS,
} from '../constants.ts';
import { getWorkingDate } from '../helpers.ts';
import type { DashboardGrowthInterface, DashboardVisitInterface, WorkInterface } from '../types.ts';

const MS_PER_DAY = MINUTES_PER_DAY * 60_000;
/** More than the shares of a rating add up to. */
const BAD_FIRST_VISIT_PENALTY = 5;

const toDayNumber = (time: number): number => Math.floor(time / MS_PER_DAY);

const buildVisit = (date: Date): DashboardVisitInterface => {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const dayOfMonth = date.getUTCDate();
  const monthStart = toDayNumber(Date.UTC(year, month, 1));
  const previousMonthStart = toDayNumber(Date.UTC(year, month - 1, 1));
  const days = new Map<number, number>();

  const getDay = (offset: number) => {
    const day = days.get(offset) ?? toDayNumber(getWorkingDate(date, offset).getTime());
    days.set(offset, day);

    return day;
  };

  return {
    today: toDayNumber(date.getTime()),
    dayOfMonth,
    monthStart,
    previousMonthStart,
    previousMonthSameDay: Math.min(previousMonthStart + dayOfMonth - 1, monthStart - 1),
    fullMonthStarts: Array.from({ length: COMPARED_MONTHS + 1 }, (_, index) =>
      toDayNumber(Date.UTC(year, month - COMPARED_MONTHS - 1 + index, 1)),
    ),
    getDay,
  };
};

/** One visit of the dashboard per day, from `today`. */
export const buildVisits = (today: Date): DashboardVisitInterface[] =>
  Array.from({ length: RATED_VISIT_DAYS }, (_, index) =>
    buildVisit(new Date(today.getTime() + index * MS_PER_DAY)),
  );

/** The dashboard's two comparisons, as the Worker computes them (`services/dashboard`). */
export const getGrowth = (
  visit: DashboardVisitInterface,
  work: WorkInterface,
): DashboardGrowthInterface => {
  const { today, monthStart, previousMonthStart, previousMonthSameDay, fullMonthStarts, getDay } =
    visit;
  const averageStart = today - (AVERAGE_JOB_VALUE_DAYS - 1);
  const revenue = { current: 0, previous: 0, fullMonth: 0, earlierMonths: 0 };
  const firstMonthStart = fullMonthStarts[0] ?? previousMonthStart;
  const jobs = { current: 0, currentCount: 0, previous: 0, previousCount: 0 };

  for (const { paidMinute, totalCents } of work.invoices) {
    const day = paidMinute === null ? null : getDay(Math.floor(paidMinute / MINUTES_PER_DAY));

    if (day !== null && day >= monthStart && day <= today) {
      revenue.current += totalCents;
    }

    if (day !== null && day >= previousMonthStart && day <= previousMonthSameDay) {
      revenue.previous += totalCents;
    }

    if (day !== null && day >= firstMonthStart && day < monthStart) {
      revenue[day >= previousMonthStart ? 'fullMonth' : 'earlierMonths'] += totalCents;
    }
  }

  for (const { status, scheduledDay, totalCents } of work.jobs) {
    const day = getDay(scheduledDay);

    if (status !== 'completed' || day < averageStart - AVERAGE_JOB_VALUE_DAYS) {
      continue;
    }

    if (day >= averageStart) {
      jobs.current += totalCents;
      jobs.currentCount += 1;
    } else {
      jobs.previous += totalCents;
      jobs.previousCount += 1;
    }
  }

  const hasBothAverages = jobs.currentCount > 0 && jobs.previousCount > 0;

  return {
    revenue: revenue.previous > 0 ? revenue.current / revenue.previous - 1 : null,
    jobValue: hasBothAverages
      ? jobs.current / jobs.currentCount / (jobs.previous / jobs.previousCount) - 1
      : null,
    fullMonth:
      revenue.earlierMonths > 0
        ? (revenue.fullMonth * COMPARED_MONTHS) / revenue.earlierMonths - 1
        : null,
  };
};

export const getOverdueCount = (visit: DashboardVisitInterface, work: WorkInterface): number =>
  work.invoices.filter(
    ({ status, issueDay, dueDay }) =>
      // The payment terms are calendar days (see `DUE_DATE_SQL` of the Worker).
      status === 'sent' && visit.getDay(issueDay) + (dueDay - issueDay) < visit.today,
  ).length;

const isGrowth = (value: number | null, max: number): boolean =>
  value !== null && value >= MIN_GROWTH && value <= max;

const isRevenueRated = (visit: DashboardVisitInterface): boolean =>
  visit.dayOfMonth >= RATED_FROM_DAY_OF_MONTH;

/** The day the template is made has both comparisons growing and a few overdue invoices. */
const isGoodFirstVisit = (visit: DashboardVisitInterface, work: WorkInterface): boolean => {
  const growth = getGrowth(visit, work);
  const overdueCount = getOverdueCount(visit, work);

  return (
    (!isRevenueRated(visit) || isGrowth(growth.revenue, MAX_REVENUE_GROWTH)) &&
    isGrowth(growth.jobValue, MAX_JOB_VALUE_GROWTH) &&
    overdueCount >= MIN_OVERDUE_INVOICES &&
    overdueCount <= MAX_OVERDUE_INVOICES
  );
};

const getShare = (results: boolean[]): number =>
  results.length === 0 ? 0 : results.filter(Boolean).length / results.length;

/**
 * How good the dashboard looks over the visits: the share with a believable revenue growth (counts
 * twice, it is the first card) plus the shares with a growth of the average job value and of the
 * last full month in the revenue chart. A history with a bad first visit loses to any good one.
 */
export const rateWork = (visits: DashboardVisitInterface[], work: WorkInterface): number => {
  const growths = visits.map((visit) => ({ visit, ...getGrowth(visit, work) }));
  const revenueShare = getShare(
    growths
      .filter(({ visit }) => isRevenueRated(visit))
      .map(({ revenue }) => isGrowth(revenue, MAX_REVENUE_GROWTH)),
  );
  const jobValueShare = getShare(
    growths.map(({ jobValue }) => isGrowth(jobValue, MAX_JOB_VALUE_GROWTH)),
  );
  const fullMonthShare = getShare(growths.map(({ fullMonth }) => (fullMonth ?? 0) > 0));
  const [firstVisit] = visits;
  const penalty = firstVisit && isGoodFirstVisit(firstVisit, work) ? 0 : BAD_FIRST_VISIT_PENALTY;

  return 2 * revenueShare + jobValueShare + fullMonthShare - penalty;
};
