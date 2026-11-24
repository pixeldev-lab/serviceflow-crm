import { describe, expect, it } from 'vitest';

import { getEarlyStartDialog } from './helpers';

describe('getEarlyStartDialog', () => {
  it('names the job and its day', () => {
    expect(getEarlyStartDialog({ jobNumber: 1181, scheduledDate: '2026-12-05' })).toEqual({
      title: 'Start job #1181 early?',
      content: 'It is scheduled for Dec 5, 2026.',
      okText: 'Start job',
      cancelText: 'Keep scheduled',
    });
  });

  it('counts the selected jobs of a later day', () => {
    expect(getEarlyStartDialog({ jobCount: 3, earlyCount: 2 })).toEqual({
      title: 'Start 2 jobs early?',
      content:
        '2 of 3 selected jobs are scheduled for a later day. Only scheduled jobs will be started; the others will be skipped.',
      okText: 'Start jobs',
      cancelText: 'Keep as is',
    });
    expect(getEarlyStartDialog({ jobCount: 1, earlyCount: 1 })).toMatchObject({
      title: 'Start 1 job early?',
      okText: 'Start job',
    });
  });
});
