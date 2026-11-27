import type { DashboardInterface } from '@shared/types';

import { getTodayUtc } from '../../helpers';
import { type JobListRowInterface, toJobListItem } from '../jobs';
import {
  DASHBOARD_INVOICE_KPIS_SQL,
  DASHBOARD_JOB_KPIS_SQL,
  DASHBOARD_RECENT_ACTIVITY_SQL,
  DASHBOARD_REVENUE_BY_CATEGORY_SQL,
  DASHBOARD_REVENUE_BY_MONTH_SQL,
  DASHBOARD_TODAY_JOBS_SQL,
} from './constants';
import {
  getDashboardDates,
  toActivity,
  toJobsByStatus,
  toRevenueByCategory,
  toRevenueByMonth,
} from './helpers';
import type {
  ActivityRowInterface,
  DashboardCategoryRowInterface,
  DashboardInvoiceKpisRowInterface,
  DashboardJobKpisRowInterface,
  DashboardRevenueMonthRowInterface,
} from './types';

/** Every dashboard widget in one batch, so the page loads with one request. */
export const getDashboard = async (
  db: D1Database,
  workspaceId: string,
): Promise<DashboardInterface> => {
  const dates = getDashboardDates(getTodayUtc());
  const [invoiceKpis, jobKpis, revenueByMonth, revenueByCategory, todayJobs, recentActivity] =
    await db.batch<unknown>([
      db
        .prepare(DASHBOARD_INVOICE_KPIS_SQL)
        .bind(
          workspaceId,
          dates.monthStart,
          dates.today,
          dates.previousMonthStart,
          dates.previousMonthSameDay,
        ),
      db
        .prepare(DASHBOARD_JOB_KPIS_SQL)
        .bind(
          workspaceId,
          dates.averageStart,
          dates.today,
          dates.previousAverageStart,
          dates.previousAverageEnd,
          dates.monthStart,
          dates.monthEnd,
          dates.today,
        ),
      db.prepare(DASHBOARD_REVENUE_BY_MONTH_SQL).bind(workspaceId, dates.revenuePeriodStart),
      db.prepare(DASHBOARD_REVENUE_BY_CATEGORY_SQL).bind(workspaceId, dates.revenuePeriodStart),
      db.prepare(DASHBOARD_TODAY_JOBS_SQL).bind(workspaceId, dates.today),
      db.prepare(DASHBOARD_RECENT_ACTIVITY_SQL).bind(workspaceId),
    ]);
  const invoiceRow = (invoiceKpis?.results[0] ?? null) as DashboardInvoiceKpisRowInterface | null;
  const jobRow = (jobKpis?.results[0] ?? null) as DashboardJobKpisRowInterface | null;

  return {
    today: dates.today,
    revenuePeriodStart: dates.revenuePeriodStart,
    kpis: {
      revenue: {
        amountCents: invoiceRow?.revenue_cents ?? 0,
        previousAmountCents: invoiceRow?.previous_revenue_cents ?? 0,
        count: invoiceRow?.revenue_count ?? 0,
      },
      openJobs: {
        count: jobRow?.open_count ?? 0,
        unassignedCount: jobRow?.open_unassigned_count ?? 0,
      },
      overdueInvoices: {
        amountCents: invoiceRow?.overdue_cents ?? 0,
        count: invoiceRow?.overdue_count ?? 0,
      },
      averageJobValue: {
        amountCents: jobRow?.average_cents ?? 0,
        previousAmountCents: jobRow?.previous_average_cents ?? 0,
        count: jobRow?.completed_count ?? 0,
      },
    },
    revenueByMonth: toRevenueByMonth(
      dates.revenuePeriodStart,
      (revenueByMonth?.results ?? []) as DashboardRevenueMonthRowInterface[],
    ),
    revenueByCategory: toRevenueByCategory(
      (revenueByCategory?.results ?? []) as DashboardCategoryRowInterface[],
    ),
    attention: {
      overdueInvoices: {
        count: invoiceRow?.overdue_count ?? 0,
        amountCents: invoiceRow?.overdue_cents ?? 0,
        oldestDueDate: invoiceRow?.oldest_overdue_due_date ?? null,
      },
      pastOpenJobs: { count: jobRow?.past_open_count ?? 0 },
      unassignedJobs: {
        count: jobRow?.open_unassigned_count ?? 0,
        earliestDate: jobRow?.earliest_unassigned_date ?? null,
      },
      uninvoicedJobs: { count: jobRow?.uninvoiced_count ?? 0 },
      draftInvoices: { count: invoiceRow?.draft_count ?? 0 },
    },
    jobsByStatus: toJobsByStatus(jobRow),
    todayJobs: ((todayJobs?.results ?? []) as JobListRowInterface[]).map(toJobListItem),
    recentActivity: ((recentActivity?.results ?? []) as ActivityRowInterface[]).map(toActivity),
  };
};
