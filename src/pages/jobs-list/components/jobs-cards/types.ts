import type { JobListItemInterface } from '@shared/types';

import type { ScheduleJobHandlerType } from '@/hooks';

export interface JobsCardsPropsInterface {
  jobs: JobListItemInterface[];
  total: number;
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
  isSelecting: boolean;
  selectedIds: string[];
  onToggleSelecting: () => void;
  onToggleJob: (jobId: string) => void;
  onScheduleRequest: ScheduleJobHandlerType;
}
