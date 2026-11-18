import type { DashboardRevenueMonthInterface } from '@shared/types';

import { formatMonthLong, formatMonthShort } from '../../helpers';
import type { RevenueTrendDatumInterface } from './types';

/** The last month of the period is the current one. */
export const toTrendData = (
  months: DashboardRevenueMonthInterface[],
): RevenueTrendDatumInterface[] =>
  months.map((month, index) => ({
    ...month,
    label: formatMonthShort(month.month),
    longLabel: formatMonthLong(month.month),
    isCurrent: index === months.length - 1,
  }));
