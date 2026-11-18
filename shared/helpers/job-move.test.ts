import { describe, expect, it } from 'vitest';

import { getJobMoveError, getMovedJobStatus } from './job-move.ts';

describe('getJobMoveError', () => {
  it('refuses to move finished jobs', () => {
    expect(getJobMoveError('completed', 'crew_oak')).toBe('locked');
    expect(getJobMoveError('cancelled', null)).toBe('locked');
  });

  it('refuses to unassign scheduled and in-progress jobs', () => {
    expect(getJobMoveError('scheduled', null)).toBe('needs_crew');
    expect(getJobMoveError('in_progress', null)).toBe('needs_crew');
  });

  it('allows other moves', () => {
    expect(getJobMoveError('new', null)).toBeNull();
    expect(getJobMoveError('new', 'crew_oak')).toBeNull();
    expect(getJobMoveError('scheduled', 'crew_cedar')).toBeNull();
  });
});

describe('getMovedJobStatus', () => {
  it('schedules a new job moved onto a crew', () => {
    expect(getMovedJobStatus('new', 'crew_oak')).toBe('scheduled');
  });

  it('keeps every other status', () => {
    expect(getMovedJobStatus('new', null)).toBe('new');
    expect(getMovedJobStatus('scheduled', 'crew_oak')).toBe('scheduled');
    expect(getMovedJobStatus('in_progress', 'crew_maple')).toBe('in_progress');
  });
});
