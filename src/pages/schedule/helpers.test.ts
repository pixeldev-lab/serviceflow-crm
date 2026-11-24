import { describe, expect, it } from 'vitest';

import { buildNewJobPath } from './helpers';

describe('buildNewJobPath', () => {
  it('passes the crew of the slot', () => {
    expect(buildNewJobPath({ date: '2026-11-24', crewId: 'crew_oak', time: '08:00' })).toBe(
      '/jobs/new?date=2026-11-24&time=08%3A00&crewId=crew_oak',
    );
  });

  it('passes the Unassigned row as a choice and leaves the crew open without a row', () => {
    expect(buildNewJobPath({ date: '2026-11-24', crewId: null })).toBe(
      '/jobs/new?date=2026-11-24&crewId=unassigned',
    );
    expect(buildNewJobPath({ date: '2026-11-24' })).toBe('/jobs/new?date=2026-11-24');
  });
});
