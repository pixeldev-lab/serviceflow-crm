import type { JobListItemInterface, JobStatusType } from '@shared/types';
import type { RefObject } from 'react';

import type { useJobsBoardQuery } from '@/api';

import type { JobHandlerType, JobStatusHandlerType } from '../../types';

export interface BoardColumnPropsInterface {
  status: JobStatusType;
  query: ReturnType<typeof useJobsBoardQuery>[JobStatusType];
  /** The job being dragged, null when nothing is. */
  draggedJob: JobListItemInterface | null;
  focusJobIdRef: RefObject<string | null>;
  /** A narrow strip with the count only; it still takes drops. */
  isCollapsed: boolean;
  /** Present on a column that can be collapsed. */
  onToggle?: VoidFunction;
  onScheduleRequest: JobHandlerType;
  onStatusChange: JobStatusHandlerType;
}
