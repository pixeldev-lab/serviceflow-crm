import type { JobListItemInterface, ScheduleInterface } from '@shared/types';
import { describe, expect, it } from 'vitest';

import { createJobListItem } from '@/testing';

import { getNarrowDates } from './helpers';

const FRIDAY = '2026-11-27';
const SATURDAY = '2026-11-28';
const SUNDAY = '2026-11-29';

const createSchedule = (
  crewJobs: JobListItemInterface[],
  unassignedJobs: JobListItemInterface[] = [],
): ScheduleInterface => ({
  weekStart: '2026-11-23',
  weekEnd: SUNDAY,
  crews: [{ id: 'crew_oak', name: 'Oak Crew', color: '#2f7d4f', jobs: crewJobs }],
  unassignedJobs,
});

describe('getNarrowDates', () => {
  it('narrows an empty weekend, never an empty working day', () => {
    expect(getNarrowDates(createSchedule([]), FRIDAY)).toEqual([SATURDAY, SUNDAY]);
  });

  it('keeps a weekend day that has a job of a crew or without one', () => {
    const job = createJobListItem({ scheduledDate: SATURDAY });

    expect(getNarrowDates(createSchedule([job]), FRIDAY)).toEqual([SUNDAY]);
    expect(
      getNarrowDates(createSchedule([job], [{ ...job, scheduledDate: SUNDAY }]), FRIDAY),
    ).toEqual([]);
  });

  it('keeps today', () => {
    expect(getNarrowDates(createSchedule([]), SATURDAY)).toEqual([SUNDAY]);
  });
});
