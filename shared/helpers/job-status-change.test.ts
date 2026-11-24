import { describe, expect, it } from 'vitest';

import { JOB_STATUSES } from '../constants/index.ts';
import { getJobStatusChangeError, isEarlyStart, isFinalJobStatus } from './job-status-change.ts';

describe('getJobStatusChangeError', () => {
  it('allows the transitions of the job lifecycle', () => {
    expect(getJobStatusChangeError('new', 'scheduled', true)).toBeNull();
    expect(getJobStatusChangeError('scheduled', 'in_progress', true)).toBeNull();
    expect(getJobStatusChangeError('in_progress', 'completed', true)).toBeNull();
    expect(getJobStatusChangeError('in_progress', 'cancelled', true)).toBeNull();
    expect(getJobStatusChangeError('cancelled', 'new', false)).toBeNull();
  });

  it('refuses transitions outside the lifecycle', () => {
    expect(getJobStatusChangeError('new', 'completed', true)).toBe('not_allowed');
    expect(getJobStatusChangeError('completed', 'scheduled', true)).toBe('not_allowed');
    expect(getJobStatusChangeError('scheduled', 'scheduled', true)).toBe('not_allowed');
  });

  it('needs a crew for scheduled and in-progress jobs', () => {
    expect(getJobStatusChangeError('new', 'scheduled', false)).toBe('needs_crew');
    expect(getJobStatusChangeError('in_progress', 'scheduled', false)).toBe('needs_crew');
  });

  it('does not need a crew to finish or cancel', () => {
    expect(getJobStatusChangeError('in_progress', 'completed', false)).toBeNull();
    expect(getJobStatusChangeError('new', 'cancelled', false)).toBeNull();
  });
});

describe('isFinalJobStatus', () => {
  it('is true only for completed jobs', () => {
    expect(JOB_STATUSES.filter(isFinalJobStatus)).toEqual(['completed']);
  });
});

describe('isEarlyStart', () => {
  it('is true only for starting a job before its day', () => {
    expect(isEarlyStart('in_progress', '2026-12-05', '2026-12-04')).toBe(true);
    expect(isEarlyStart('in_progress', '2026-12-05', '2026-12-05')).toBe(false);
    expect(isEarlyStart('in_progress', '2026-12-05', '2026-12-06')).toBe(false);
    expect(isEarlyStart('cancelled', '2026-12-05', '2026-12-04')).toBe(false);
  });
});
