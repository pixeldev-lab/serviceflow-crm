import type { ActivityInterface } from './activity.ts';
import type { JobStatusType, ServiceCategoryType } from './enums.ts';
import type { InvoiceSummaryBucketInterface } from './invoice.ts';
import type { JobListItemInterface } from './job.ts';

/** An amount for the current period and for the comparable previous one. */
export interface DashboardComparisonInterface {
  amountCents: number;
  previousAmountCents: number;
  /** Items counted in the current period. */
  count: number;
}

export interface DashboardOpenJobsInterface {
  /** New, Scheduled and In progress. */
  count: number;
  /** Open jobs without a crew. */
  unassignedCount: number;
}

export interface DashboardKpisInterface {
  /** Paid invoices of the current month by payment date; previous = the same days of last month. */
  revenue: DashboardComparisonInterface;
  openJobs: DashboardOpenJobsInterface;
  overdueInvoices: InvoiceSummaryBucketInterface;
  /** Average total of jobs completed in the last 30 days; previous = the 30 days before. */
  averageJobValue: DashboardComparisonInterface;
}

export interface DashboardRevenueMonthInterface {
  /** `YYYY-MM`. */
  month: string;
  amountCents: number;
  /** Paid invoices. */
  count: number;
}

export interface DashboardCategoryRevenueInterface {
  category: ServiceCategoryType;
  /** Line items of paid invoices, tax spread proportionally, so categories add up to the trend. */
  amountCents: number;
}

export interface DashboardJobStatusCountInterface {
  status: JobStatusType;
  count: number;
}

export interface DashboardCountInterface {
  count: number;
}

export interface DashboardOverdueAttentionInterface {
  count: number;
  amountCents: number;
  /** Due date of the oldest overdue invoice, `YYYY-MM-DD`; null when nothing is overdue. */
  oldestDueDate: string | null;
}

export interface DashboardUnassignedAttentionInterface {
  /** Open jobs without a crew. */
  count: number;
  /** Earliest scheduled date among them, `YYYY-MM-DD`; it may be in the past. */
  earliestDate: string | null;
}

/** Work that waits for the office, for the "Needs attention" card. */
export interface DashboardAttentionInterface {
  overdueInvoices: DashboardOverdueAttentionInterface;
  /** New, Scheduled or In progress jobs dated before today. */
  pastOpenJobs: DashboardCountInterface;
  unassignedJobs: DashboardUnassignedAttentionInterface;
  /** Completed jobs without an invoice (a draft counts as an invoice). */
  uninvoicedJobs: DashboardCountInterface;
  draftInvoices: DashboardCountInterface;
}

export interface DashboardInterface {
  /** Today in UTC, `YYYY-MM-DD`. */
  today: string;
  /** First day of the revenue period (trend and categories), `YYYY-MM-DD`; it ends today. */
  revenuePeriodStart: string;
  kpis: DashboardKpisInterface;
  attention: DashboardAttentionInterface;
  /** One entry per month of the revenue period, oldest first, months without payments included. */
  revenueByMonth: DashboardRevenueMonthInterface[];
  /** Every service category, largest first. */
  revenueByCategory: DashboardCategoryRevenueInterface[];
  /** Jobs scheduled in the current month, every status in workflow order. */
  jobsByStatus: DashboardJobStatusCountInterface[];
  /** Today's jobs by start time, cancelled excluded. */
  todayJobs: JobListItemInterface[];
  /** Latest events, newest first. */
  recentActivity: ActivityInterface[];
}
