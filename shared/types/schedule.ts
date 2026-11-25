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

/** A job's place on the schedule, enough to tell whether two jobs of a crew overlap. */
export interface ScheduleSlotInterface {
  /** Absent for a job that is not saved yet. */
  id?: string;
  crewId: string | null;
  scheduledDate: string;
  startTime: string;
  durationMinutes: number;
}

/** Another job of the same crew whose time overlaps (409 `SCHEDULE_OVERLAP`). */
export interface ScheduleConflictInterface {
  id: string;
  number: number;
  clientName: string;
  title: string;
  startTime: string;
  durationMinutes: number;
}

/** A job of a bulk crew change that would overlap other jobs of the crew. */
export interface BulkScheduleConflictInterface extends ScheduleConflictInterface {
  scheduledDate: string;
  /** Numbers of the overlapping jobs, by start time; they may be in the same change. */
  overlapsWith: number[];
}
