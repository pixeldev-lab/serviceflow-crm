import type { InvoicesFiltersPropsInterface } from '../../types';

export interface InvoicesToolbarPropsInterface extends InvoicesFiltersPropsInterface {
  /** Null until it is known. */
  resultCount: number | null;
  isCountLoading: boolean;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}
