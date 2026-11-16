import type { ClientsFiltersPropsInterface } from '../../types';

export interface ClientsToolbarPropsInterface extends ClientsFiltersPropsInterface {
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}
