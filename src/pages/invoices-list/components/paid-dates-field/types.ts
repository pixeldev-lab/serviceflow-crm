import type { InvoicesFiltersPropsInterface } from '../../types';

export interface PaidDatesFieldPropsInterface extends InvoicesFiltersPropsInterface {
  /** Custom dates under the one-tap ranges (not on phones). */
  hasDateRange?: boolean;
}
