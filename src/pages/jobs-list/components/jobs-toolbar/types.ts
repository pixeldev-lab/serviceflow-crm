import type { JobsFiltersPropsInterface } from '../../types';

export interface JobsToolbarPropsInterface extends JobsFiltersPropsInterface {
  /** The board columns are the statuses. */
  isStatusHidden: boolean;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}
