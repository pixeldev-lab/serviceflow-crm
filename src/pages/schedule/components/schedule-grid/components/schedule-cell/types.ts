import type { JobListItemInterface } from '@shared/types';

import type { JobHandlerType } from '../../../../types';
import type { ScheduleRowInterface } from '../../types';

export interface ScheduleCellPropsInterface {
  row: ScheduleRowInterface;
  date: string;
  /** "Oak Crew, Thursday, November 20" — for the add button and drag announcements. */
  label: string;
  jobs: JobListItemInterface[];
  isToday: boolean;
  isWeekend: boolean;
  isDragDisabled: boolean;
  onMoveRequest: JobHandlerType;
}
