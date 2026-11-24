import type { ServiceCatalogFiltersPropsInterface } from '../../types';

export interface CatalogToolbarPropsInterface extends ServiceCatalogFiltersPropsInterface {
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onAdd: () => void;
}
