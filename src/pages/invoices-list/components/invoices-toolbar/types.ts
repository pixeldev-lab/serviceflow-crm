import type { InvoicesFiltersPropsInterface } from '../../types';

export interface InvoicesToolbarPropsInterface extends InvoicesFiltersPropsInterface {
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}
