import { describe, expect, it } from 'vitest';

import { findScheduleOverlaps, type ScheduledJobSlotInterface } from './schedule-overlap.ts';

const SLOT = {
  id: 'job_moved',
  crewId: 'crew_oak',
  scheduledDate: '2026-11-20',
  startTime: '09:00',
  durationMinutes: 120,
};

const createJob = (patch: Partial<ScheduledJobSlotInterface>): ScheduledJobSlotInterface => ({
  id: 'job_other',
  status: 'scheduled',
  crewId: 'crew_oak',
  scheduledDate: '2026-11-20',
  startTime: '10:00',
  durationMinutes: 60,
  ...patch,
});

describe('findScheduleOverlaps', () => {
  it('finds jobs of the crew that overlap on the same day, by start time', () => {
    const later = createJob({ id: 'job_later', startTime: '10:30' });
    const earlier = createJob({ id: 'job_earlier', startTime: '08:00', durationMinutes: 90 });
    const inside = createJob({ id: 'job_inside', startTime: '09:15', durationMinutes: 15 });

    expect(findScheduleOverlaps(SLOT, [later, earlier, inside])).toEqual([earlier, inside, later]);
  });

  it('ignores jobs that only touch the slot', () => {
    const before = createJob({ startTime: '08:00', durationMinutes: 60 });
    const after = createJob({ startTime: '11:00' });

    expect(findScheduleOverlaps(SLOT, [before, after])).toEqual([]);
  });

  it('ignores the job itself, cancelled jobs, other crews and other days', () => {
    const jobs = [
      createJob({ id: 'job_moved' }),
      createJob({ status: 'cancelled' }),
      createJob({ crewId: 'crew_cedar' }),
      createJob({ crewId: null }),
      createJob({ scheduledDate: '2026-11-21' }),
    ];

    expect(findScheduleOverlaps(SLOT, jobs)).toEqual([]);
  });

  it('counts completed and in-progress jobs', () => {
    const jobs = [createJob({ status: 'completed' }), createJob({ status: 'in_progress' })];

    expect(findScheduleOverlaps(SLOT, jobs)).toHaveLength(2);
  });

  it('never reports overlaps for an unassigned slot', () => {
    expect(findScheduleOverlaps({ ...SLOT, crewId: null }, [createJob({ crewId: null })])).toEqual(
      [],
    );
  });
});
