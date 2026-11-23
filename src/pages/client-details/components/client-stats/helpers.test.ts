import type { ClientStatsInterface } from '@shared/types';
import { describe, expect, it } from 'vitest';

import { getVisitStat } from './helpers';

const createStats = (nextJobDate: string | null, lastJobDate: string | null) =>
  ({ nextJobDate, lastJobDate }) as ClientStatsInterface;

describe('getVisitStat', () => {
  it('shows the next job and when the last one was', () => {
    expect(getVisitStat(createStats('2026-12-01', '2026-11-17'))).toEqual({
      label: 'Next job',
      value: 'Dec 1, 2026',
      hint: 'Last Nov 17, 2026',
    });
  });

  it('tells that the next job is the first one', () => {
    expect(getVisitStat(createStats('2026-12-01', null)).hint).toBe('No earlier jobs');
  });

  it('shows the last job when nothing is planned', () => {
    expect(getVisitStat(createStats(null, '2026-11-17'))).toEqual({
      label: 'Last job',
      value: 'Nov 17, 2026',
      hint: 'No upcoming jobs',
    });
  });

  it('has no date without jobs', () => {
    expect(getVisitStat(createStats(null, null))).toEqual({
      label: 'Last job',
      value: '—',
      hint: 'None yet',
    });
  });
});
