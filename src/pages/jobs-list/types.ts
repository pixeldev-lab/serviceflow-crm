import type { JobsListQueryType } from '@shared/schemas';
import type { JobInvoiceFilterType, TeamInterface } from '@shared/types';

import type { useJobsBoardQuery } from '@/api';
import type { SetListParamsType } from '@/hooks';

export type JobsViewType = 'list' | 'board';

/** Toolbar filters besides the search. */
export type JobsFilterKeyType = 'status' | 'crew' | 'priority' | 'dates' | 'invoice';

export interface JobInvoiceOptionInterface {
  value: JobInvoiceFilterType;
  label: string;
}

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

export type JobsBoardColumnsType = ReturnType<typeof useJobsBoardQuery>;
