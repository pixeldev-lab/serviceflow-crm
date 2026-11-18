import type { DashboardRevenueMonthInterface } from '@shared/types';

export interface RevenueTrendCardPropsInterface {
  months: DashboardRevenueMonthInterface[];
}

export interface RevenueTrendDatumInterface extends DashboardRevenueMonthInterface {
  label: string;
  longLabel: string;
  isCurrent: boolean;
}
