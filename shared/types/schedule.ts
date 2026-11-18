import type { JobListItemInterface } from './job.ts';
import type { CrewInterface } from './team.ts';

export interface ScheduleCrewInterface extends CrewInterface {
  jobs: JobListItemInterface[];
}

/** Jobs of one week (Monday to Sunday) grouped by crew, cancelled jobs excluded. */
export interface ScheduleInterface {
  weekStart: string;
  weekEnd: string;
  crews: ScheduleCrewInterface[];
  unassignedJobs: JobListItemInterface[];
}
