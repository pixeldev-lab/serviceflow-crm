import type { DashboardCategoryRevenueInterface } from '@shared/types';

import { SERVICE_CATEGORY_LABELS } from '@/constants';

import { getShare } from '../../helpers';
import type { ServiceSegmentInterface } from './types';

/** Categories with revenue, in the order they come (largest first). */
export const toServiceSegments = (
  categories: DashboardCategoryRevenueInterface[],
): ServiceSegmentInterface[] => {
  const total = categories.reduce((sum, item) => sum + item.amountCents, 0);

  return categories
    .filter((item) => item.amountCents > 0)
    .map((item) => ({
      category: item.category,
      label: SERVICE_CATEGORY_LABELS[item.category],
      amountCents: item.amountCents,
      share: getShare(item.amountCents, total),
    }));
};
