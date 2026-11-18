import type { JobListItemInterface } from '@shared/types';

import type { JobHandlerType } from '../../../../types';

export interface ScheduleJobCardPropsInterface {
  job: JobListItemInterface;
  /** True while another week loads: the dimmed grid is not a drop target yet. */
  isDragDisabled: boolean;
  onMoveRequest: JobHandlerType;
}
