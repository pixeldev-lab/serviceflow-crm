import type { ScheduleInterface } from '@shared/types';
import { describe, expect, it } from 'vitest';

import { createJobListItem } from '@/testing';

import { findMoveOverlaps } from './helpers';

const OAK = { id: 'crew_oak', name: 'Oak Crew', color: '#2f7d4f' };
const CEDAR = { id: 'crew_cedar', name: 'Cedar Crew', color: '#8a5a2b' };
const moved = createJobListItem({ id: 'job_moved', number: 1001, crewId: 'crew_cedar' });
const busy = createJobListItem({
  id: 'job_busy',
  number: 1050,
  startTime: '08:30',
  clientName: 'Hailey Duarte',
  title: 'Hedge trimming',
});

const week: ScheduleInterface = {
  weekStart: '2026-11-16',
  weekEnd: '2026-11-22',
  crews: [
    { ...OAK, jobs: [busy] },
    { ...CEDAR, jobs: [moved] },
  ],
  unassignedJobs: [],
};

describe('findMoveOverlaps', () => {
  it('finds jobs of the target crew that the moved job would overlap', () => {
    expect(findMoveOverlaps(week, { job: moved, scheduledDate: '2026-11-18', crew: OAK })).toEqual([
      {
        id: 'job_busy',
        number: 1050,
        clientName: 'Hailey Duarte',
        title: 'Hedge trimming',
        startTime: '08:30',
        durationMinutes: 60,
      },
    ]);
  });

  it('finds nothing on another day, for Unassigned or without a cached week', () => {
    expect(findMoveOverlaps(week, { job: moved, scheduledDate: '2026-11-19', crew: OAK })).toEqual(
      [],
    );
    expect(findMoveOverlaps(week, { job: moved, scheduledDate: '2026-11-18', crew: null })).toEqual(
      [],
    );
    expect(
      findMoveOverlaps(undefined, { job: moved, scheduledDate: '2026-11-18', crew: OAK }),
    ).toEqual([]);
  });
});
