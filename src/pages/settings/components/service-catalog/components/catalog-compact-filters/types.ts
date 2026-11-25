import type { ServiceCatalogFiltersPropsInterface } from '../../types';

export interface CatalogCompactFiltersPropsInterface extends ServiceCatalogFiltersPropsInterface {
  /** Services matching the current filters; null while loading. */
  resultCount: number | null;
  isCountLoading: boolean;
}
