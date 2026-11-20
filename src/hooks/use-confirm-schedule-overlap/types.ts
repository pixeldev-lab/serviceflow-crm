import type { ScheduleConflictInterface } from '@shared/types';

export interface ScheduleOverlapInterface {
  /** Null when the crew name is not known (yet). */
  crewName: string | null;
  scheduledDate: string;
  startTime: string;
  durationMinutes: number;
  conflicts: ScheduleConflictInterface[];
}

/** Resolves true when the user chose "Schedule anyway". */
export type ConfirmScheduleOverlapType = (overlap: ScheduleOverlapInterface) => Promise<boolean>;
