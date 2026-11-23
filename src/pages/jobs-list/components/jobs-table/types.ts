import type { JobsListQueryType } from '@shared/schemas';
import type { JobListItemInterface } from '@shared/types';

import type { ScheduleJobHandlerType, SetListParamsType } from '@/hooks';

export interface JobsTablePropsInterface {
  jobs: JobListItemInterface[];
  total: number;
  params: JobsListQueryType;
  setParams: SetListParamsType<JobsListQueryType>;
  onPageChange: (page: number, pageSize: number) => void;
  isFetching: boolean;
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  onScheduleRequest: ScheduleJobHandlerType;
}
