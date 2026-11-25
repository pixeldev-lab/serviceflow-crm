import type { BulkScheduleConflictInterface, ScheduleConflictInterface } from '@shared/types';
import type { ReactNode } from 'react';

export interface ScheduleOverlapInterface {
  /** Null when the crew name is not known (yet). */
  crewName: string | null;
  scheduledDate: string;
  startTime: string;
  durationMinutes: number;
  conflicts: ScheduleConflictInterface[];
}

/** Several jobs given to one crew at once. */
export interface BulkScheduleOverlapInterface {
  /** Null when the crew name is not known (yet). */
  crewName: string | null;
  /** The jobs of the change that would overlap. */
  bulkConflicts: BulkScheduleConflictInterface[];
}

export interface ScheduleOverlapDialogInterface {
  title: string;
  content: ReactNode;
  okText: string;
}

/** Resolves true when the user chose "Schedule anyway" / "Assign anyway". */
export type ConfirmScheduleOverlapType = (
  overlap: ScheduleOverlapInterface | BulkScheduleOverlapInterface,
) => Promise<boolean>;
