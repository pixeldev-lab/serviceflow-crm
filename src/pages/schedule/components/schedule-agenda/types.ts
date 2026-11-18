import type { JobListItemInterface } from '@shared/types';

export interface ScheduleAgendaPropsInterface {
  date: string;
  jobs: JobListItemInterface[];
}
