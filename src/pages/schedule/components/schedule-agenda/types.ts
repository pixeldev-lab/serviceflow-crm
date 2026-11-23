import type { JobListItemInterface } from '@shared/types';

import type { JobHandlerType } from '../../types';

export interface ScheduleAgendaPropsInterface {
  date: string;
  jobs: JobListItemInterface[];
  onMoveRequest: JobHandlerType;
  onScheduleRequest: JobHandlerType;
}
