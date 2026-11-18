import { JOB_STATUSES, SERVICE_CATEGORIES } from '@shared/constants';
import { addDays, addMonths, getMonthStart } from '@shared/helpers';
import type {
  ActivityInterface,
  DashboardCategoryRevenueInterface,
  DashboardJobStatusCountInterface,
  DashboardRevenueMonthInterface,
} from '@shared/types';

import { AVERAGE_JOB_VALUE_DAYS, REVENUE_PERIOD_MONTHS } from './constants';
import type {
  ActivityRowInterface,
  DashboardCategoryRowInterface,
  DashboardDatesInterface,
  DashboardJobKpisRowInterface,
  DashboardRevenueMonthRowInterface,
} from './types';

export const getDashboardDates = (today: string): DashboardDatesInterface => {
  const monthStart = getMonthStart(today);
  const previousMonthStart = addMonths(today, -1);
  const dayOfMonth = Number(today.slice(8, 10));
  const sameDay = addDays(previousMonthStart, dayOfMonth - 1);
  const previousMonthEnd = addDays(monthStart, -1);
  const averageStart = addDays(today, -(AVERAGE_JOB_VALUE_DAYS - 1));

  return {
    today,
    monthStart,
    monthEnd: addDays(addMonths(today, 1), -1),
    previousMonthStart,
    previousMonthSameDay: sameDay < previousMonthEnd ? sameDay : previousMonthEnd,
    averageStart,
    previousAverageStart: addDays(averageStart, -AVERAGE_JOB_VALUE_DAYS),
    previousAverageEnd: addDays(averageStart, -1),
    revenuePeriodStart: addMonths(today, -(REVENUE_PERIOD_MONTHS - 1)),
  };
};

/** Every month of the period, oldest first; months without payments get zeros. */
export const toRevenueByMonth = (
  periodStart: string,
  rows: DashboardRevenueMonthRowInterface[],
): DashboardRevenueMonthInterface[] =>
  Array.from({ length: REVENUE_PERIOD_MONTHS }, (_, index) => {
    const month = addMonths(periodStart, index).slice(0, 7);
    const row = rows.find((item) => item.month === month);

    return { month, amountCents: row?.amount_cents ?? 0, count: row?.count ?? 0 };
  });

/** Every category, largest first; ties keep the catalog order. */
export const toRevenueByCategory = (
  rows: DashboardCategoryRowInterface[],
): DashboardCategoryRevenueInterface[] =>
  SERVICE_CATEGORIES.map((category) => ({
    category,
    amountCents: rows.find((row) => row.category === category)?.amount_cents ?? 0,
  })).sort((a, b) => b.amountCents - a.amountCents);

export const toJobsByStatus = (
  row: DashboardJobKpisRowInterface | null,
): DashboardJobStatusCountInterface[] =>
  JOB_STATUSES.map((status) => ({ status, count: row?.[`month_${status}_count`] ?? 0 }));

export const toActivity = (row: ActivityRowInterface): ActivityInterface => ({
  id: row.id,
  type: row.type,
  entityType: row.entity_type,
  entityId: row.entity_id,
  message: row.message,
  createdAt: row.created_at,
});
