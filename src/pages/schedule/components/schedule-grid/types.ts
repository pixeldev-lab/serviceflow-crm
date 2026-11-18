import type { JobListItemInterface, ScheduleInterface } from '@shared/types';

export interface ScheduleGridPropsInterface {
  schedule: ScheduleInterface;
  today: string;
  isFetching: boolean;
}

/** One grid row: a crew, or the "Unassigned" row (`crewId` null). */
export interface ScheduleRowInterface {
  key: string;
  crewId: string | null;
  name: string | null;
  color: string | null;
  jobs: JobListItemInterface[];
}
