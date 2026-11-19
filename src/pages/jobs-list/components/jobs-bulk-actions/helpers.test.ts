import { describe, expect, it } from 'vitest';

import { getResultMessage } from './helpers';

describe('getResultMessage', () => {
  it('counts the jobs that became scheduled', () => {
    expect(getResultMessage({ updatedCount: 3, scheduledCount: 2, skipped: [] })).toBe(
      '3 jobs updated, 2 scheduled.',
    );
  });

  it('omits the scheduled count when no job was scheduled', () => {
    expect(getResultMessage({ updatedCount: 1, scheduledCount: 0, skipped: [] })).toBe(
      '1 job updated.',
    );
    expect(getResultMessage({ updatedCount: 0, scheduledCount: 0, skipped: [] })).toBe(
      'No jobs were changed.',
    );
  });
});
