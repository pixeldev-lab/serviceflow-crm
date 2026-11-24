import type { JobsFiltersPropsInterface } from '../../types';

export interface JobsToolbarPropsInterface extends JobsFiltersPropsInterface {
  /** The board columns are the statuses. */
  isStatusHidden: boolean;
  /** Null until it is known, and for the board, whose columns load apart. */
  resultCount: number | null;
  isCountLoading: boolean;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}
