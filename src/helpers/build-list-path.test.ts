import { describe, expect, it } from 'vitest';

import { buildListPath } from './build-list-path';

describe('buildListPath', () => {
  it('serializes filters the way list schemas read them', () => {
    expect(buildListPath('/jobs', { status: ['new', 'scheduled'], crewId: 'crew_oak' })).toBe(
      '/jobs?status=new%2Cscheduled&crewId=crew_oak',
    );
  });
});
