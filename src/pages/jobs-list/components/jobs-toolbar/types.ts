import type { JobsFiltersPropsInterface } from '../../types';

export interface JobsToolbarPropsInterface extends JobsFiltersPropsInterface {
  /** The board columns are the statuses. */
  isStatusHidden: boolean;
  /** Null while it is loading, and for the board, whose columns load apart. */
  resultCount: number | null;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}
