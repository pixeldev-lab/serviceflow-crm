import { findScheduleOverlaps, getMovedJobStatus } from '@shared/helpers';
import type {
  JobListItemInterface,
  ScheduleConflictInterface,
  ScheduleInterface,
} from '@shared/types';

import type { MoveJobVariablesInterface } from '@/api';
import { formatShortDay } from '@/helpers';

import type { ScheduleOverlapInterface } from '../use-confirm-schedule-overlap';

/** "Job #1162 scheduled for Mon, Nov 23 · Maple Crew." — the activity feed uses the same words. */
export const getMoveConfirmation = (variables: MoveJobVariablesInterface): string => {
  const { job, scheduledDate, crew } = variables;
  const verb =
    getMovedJobStatus(job.status, crew?.id ?? null) === job.status ? 'moved to' : 'scheduled for';

  return `Job #${job.number} ${verb} ${formatShortDay(scheduledDate)} · ${crew?.name ?? 'Unassigned'}.`;
};

const toScheduleConflict = (job: JobListItemInterface): ScheduleConflictInterface => ({
  id: job.id,
  number: job.number,
  clientName: job.clientName,
  title: job.title,
  startTime: job.startTime,
  durationMinutes: job.durationMinutes,
});

/**
 * Jobs of the target crew that the moved job would overlap, from the cached week of the target
 * day; none when that week is not cached (the server still checks).
 */
export const findMoveOverlaps = (
  schedule: ScheduleInterface | undefined,
  variables: MoveJobVariablesInterface,
): ScheduleConflictInterface[] => {
  const { job, scheduledDate, crew } = variables;

  if (!schedule || !crew) {
    return [];
  }

  const slot = {
    id: job.id,
    crewId: crew.id,
    scheduledDate,
    startTime: job.startTime,
    durationMinutes: job.durationMinutes,
  };
  const jobs = schedule.crews.flatMap((item) => item.jobs);

  return findScheduleOverlaps(slot, jobs).map(toScheduleConflict);
};

export const toMoveOverlap = (
  variables: MoveJobVariablesInterface,
  conflicts: ScheduleConflictInterface[],
): ScheduleOverlapInterface => ({
  crewName: variables.crew?.name ?? null,
  scheduledDate: variables.scheduledDate,
  startTime: variables.job.startTime,
  durationMinutes: variables.job.durationMinutes,
  conflicts,
});
