import type { JobsFiltersPropsInterface } from '../../types';

export interface JobsMobileFiltersPropsInterface extends JobsFiltersPropsInterface {
  resultCount: number | null;
  isCountLoading: boolean;
}
