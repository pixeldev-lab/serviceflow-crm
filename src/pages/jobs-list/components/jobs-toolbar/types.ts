import type { JobsFiltersPropsInterface } from '../../types';

export interface JobsToolbarPropsInterface extends JobsFiltersPropsInterface {
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}
