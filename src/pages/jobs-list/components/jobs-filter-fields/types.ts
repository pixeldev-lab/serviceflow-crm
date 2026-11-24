import type { JobsFiltersPropsInterface, JobsPanelFilterKeyType } from '../../types';

export interface JobsFilterFieldsPropsInterface extends JobsFiltersPropsInterface {
  filters: JobsPanelFilterKeyType[];
  /** Custom dates under the one-tap ranges (not on phones). */
  hasDateRange?: boolean;
}
