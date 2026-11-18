import type { JobListItemInterface, ScheduleInterface } from '@shared/types';

import { DEFAULT_SLOT_START, LATEST_SLOT_START, SLOT_STEP_MINUTES } from './constants';
import type { ScheduleRowInterface } from './types';

const toMinutes = (time: string): number => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);

  return hours * 60 + minutes;
};

const toTime = (minutes: number): string =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

export const getScheduleRows = (schedule: ScheduleInterface): ScheduleRowInterface[] => [
  ...schedule.crews.map((crew) => ({
    key: crew.id,
    crewId: crew.id,
    name: crew.name,
    color: crew.color,
    jobs: crew.jobs,
  })),
  { key: 'unassigned', crewId: null, name: null, color: null, jobs: schedule.unassignedJobs },
];

/** Start of a new job in a cell: right after its last job, rounded up to 15 minutes. */
export const getSlotStartTime = (jobs: JobListItemInterface[]): string => {
  if (jobs.length === 0) {
    return DEFAULT_SLOT_START;
  }

  const lastEnd = Math.max(...jobs.map((job) => toMinutes(job.startTime) + job.durationMinutes));
  const rounded = Math.ceil(lastEnd / SLOT_STEP_MINUTES) * SLOT_STEP_MINUTES;

  return toTime(Math.min(rounded, toMinutes(LATEST_SLOT_START)));
};
