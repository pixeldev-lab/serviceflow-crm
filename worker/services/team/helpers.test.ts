import { getWeekDates } from '@shared/helpers';
import { describe, expect, it } from 'vitest';

import { toCrewWorkload } from './helpers';

const WEEK = getWeekDates('2026-11-16');

describe('toCrewWorkload', () => {
  it('fills the week, counts only working days as capacity', () => {
    const workload = toCrewWorkload(
      'crew_oak',
      WEEK,
      [
        { crew_id: 'crew_oak', scheduled_date: '2026-11-16', minutes: 300, job_count: 3 },
        { crew_id: 'crew_oak', scheduled_date: '2026-11-21', minutes: 120, job_count: 1 },
        { crew_id: 'crew_cedar', scheduled_date: '2026-11-16', minutes: 480, job_count: 4 },
      ],
      { crew_id: 'crew_oak', open_count: 7, completed_count: 23 },
    );

    expect(workload.days.map((day) => day.minutes)).toEqual([300, 0, 0, 0, 0, 120, 0]);
    expect(workload.days.map((day) => day.capacityMinutes)).toEqual([
      480, 480, 480, 480, 480, 0, 0,
    ]);
    expect(workload).toMatchObject({
      crewId: 'crew_oak',
      bookedMinutes: 420,
      capacityMinutes: 2400,
      openJobCount: 7,
      completedJobCount: 23,
    });
  });

  it('gives zeros to a crew without jobs', () => {
    expect(toCrewWorkload('crew_maple', WEEK, [], undefined)).toMatchObject({
      bookedMinutes: 0,
      openJobCount: 0,
      completedJobCount: 0,
    });
  });
});
