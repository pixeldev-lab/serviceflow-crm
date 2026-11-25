import type { JobsFilterKeyType, JobsFiltersPropsInterface } from '../../types';

export interface JobsFilterFieldsPropsInterface extends JobsFiltersPropsInterface {
  filters: JobsFilterKeyType[];
  /** Custom dates under the one-tap ranges (not on phones). */
  hasDateRange?: boolean;
}
