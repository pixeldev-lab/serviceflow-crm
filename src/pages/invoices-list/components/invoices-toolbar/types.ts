import type { InvoicesFiltersPropsInterface } from '../../types';

export interface InvoicesToolbarPropsInterface extends InvoicesFiltersPropsInterface {
  /** Null while it is loading. */
  resultCount: number | null;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}
