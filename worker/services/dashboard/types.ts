import type { ActivityInterface, ServiceCategoryType } from '@shared/types';

export interface DashboardInvoiceKpisRowInterface {
  revenue_cents: number;
  revenue_count: number;
  previous_revenue_cents: number;
  overdue_cents: number;
  overdue_count: number;
  oldest_overdue_due_date: string | null;
  draft_count: number;
}

export interface DashboardJobKpisRowInterface {
  open_count: number;
  open_unassigned_count: number;
  earliest_unassigned_date: string | null;
  past_open_count: number;
  uninvoiced_count: number;
  average_cents: number;
  completed_count: number;
  previous_average_cents: number;
  month_new_count: number;
  month_scheduled_count: number;
  month_in_progress_count: number;
  month_completed_count: number;
  month_cancelled_count: number;
}

export interface DashboardRevenueMonthRowInterface {
  month: string;
  amount_cents: number;
  count: number;
}

export interface DashboardCategoryRowInterface {
  category: ServiceCategoryType;
  amount_cents: number;
}

export interface ActivityRowInterface {
  id: string;
  type: ActivityInterface['type'];
  entity_type: ActivityInterface['entityType'];
  entity_id: string;
  message: string;
  created_at: string;
}

/** `YYYY-MM-DD` boundaries of every dashboard window, derived from today. */
export interface DashboardDatesInterface {
  today: string;
  monthStart: string;
  monthEnd: string;
  previousMonthStart: string;
  /** The same day of last month, capped at its last day. */
  previousMonthSameDay: string;
  averageStart: string;
  previousAverageStart: string;
  previousAverageEnd: string;
  revenuePeriodStart: string;
}
