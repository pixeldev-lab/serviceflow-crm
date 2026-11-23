import type { JobsListQueryType } from '@shared/schemas';
import type { TeamInterface } from '@shared/types';

import type { SetListParamsType } from '@/hooks';

export type JobsViewType = 'list' | 'board';

export interface JobsFiltersPropsInterface {
  params: JobsListQueryType;
  setParams: SetListParamsType<JobsListQueryType>;
  team: TeamInterface | undefined;
}

export interface JobsSortOptionInterface {
  key: string;
  label: string;
  sortBy: JobsListQueryType['sortBy'];
  sortOrder: JobsListQueryType['sortOrder'];
}

export interface DatePresetInterface {
  key: string;
  label: string;
  /** Day offsets from today; null means open-ended. */
  fromDays: number | null;
  toDays: number | null;
}

export interface DateRangeInterface {
  dateFrom: string | undefined;
  dateTo: string | undefined;
}

export interface JobsSelectionInterface {
  /** Filters the selection was made under; another filter set starts with nothing selected. */
  key: string;
  ids: string[];
}
