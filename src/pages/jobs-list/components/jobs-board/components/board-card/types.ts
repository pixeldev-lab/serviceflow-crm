import type { JobListItemInterface } from '@shared/types';
import type { RefObject } from 'react';

import type { JobHandlerType, JobStatusHandlerType } from '../../types';

export interface BoardCardPropsInterface {
  job: JobListItemInterface;
  /** True while other filters load: the dimmed board does not take drops yet. */
  isDragDisabled: boolean;
  /** Id of the job that takes the focus when its card appears in a new column. */
  focusJobIdRef: RefObject<string | null>;
  onScheduleRequest: JobHandlerType;
  onStatusChange: JobStatusHandlerType;
}
