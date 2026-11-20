import type { JobStatusType, ScheduleSlotInterface } from '../types/index.ts';

export interface ScheduledJobSlotInterface extends ScheduleSlotInterface {
  id: string;
  status: JobStatusType;
}

const toMinutes = (time: string): number => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);

  return hours * 60 + minutes;
};

/**
 * Other jobs of the same crew on the same day whose time overlaps the slot, by start time.
 * Cancelled jobs free their time; jobs that only touch (one ends when the other starts) and
 * unassigned slots never overlap.
 */
export const findScheduleOverlaps = <JobType extends ScheduledJobSlotInterface>(
  slot: ScheduleSlotInterface,
  jobs: JobType[],
): JobType[] => {
  if (!slot.crewId) {
    return [];
  }

  const start = toMinutes(slot.startTime);
  const end = start + slot.durationMinutes;

  return jobs
    .filter((job) => {
      if (
        job.id === slot.id ||
        job.status === 'cancelled' ||
        job.crewId !== slot.crewId ||
        job.scheduledDate !== slot.scheduledDate
      ) {
        return false;
      }

      const jobStart = toMinutes(job.startTime);

      return jobStart < end && start < jobStart + job.durationMinutes;
    })
    .sort((first, second) => first.startTime.localeCompare(second.startTime));
};
