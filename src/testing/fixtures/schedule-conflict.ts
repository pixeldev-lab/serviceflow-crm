import type { ScheduleConflictInterface } from '@shared/types';

/** Another job of Oak Crew that overlaps the slot under test. */
export const createScheduleConflict = (
  overrides: Partial<ScheduleConflictInterface> = {},
): ScheduleConflictInterface => ({
  id: 'job_0050',
  number: 1050,
  clientName: 'Hailey Duarte',
  title: 'Hedge trimming',
  startTime: '08:30',
  durationMinutes: 60,
  ...overrides,
});
