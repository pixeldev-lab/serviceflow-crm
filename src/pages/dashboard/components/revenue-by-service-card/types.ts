import type { DashboardCategoryRevenueInterface, ServiceCategoryType } from '@shared/types';

export interface RevenueByServiceCardPropsInterface {
  categories: DashboardCategoryRevenueInterface[];
  /** Months in the period, for the corner label. */
  periodMonths: number;
}

export interface ServiceSegmentInterface {
  category: ServiceCategoryType;
  label: string;
  amountCents: number;
  /** Rounded percent of the total. */
  share: number;
}

/** The highlighted category (hovered segment or legend row), `null` when none. */
export type ActiveCategoryType = ServiceCategoryType | null;

export type ActiveCategoryChangeType = (category: ActiveCategoryType) => void;
