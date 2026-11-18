import { describe, expect, it } from 'vitest';

import type { JobInputType } from './job-input.ts';
import {
  jobInputSchema,
  jobScheduleInputSchema,
  jobsBulkInputSchema,
  lineItemInputSchema,
} from './job-input.ts';

const validJob: JobInputType = {
  clientId: 'cli_011',
  propertyId: 'prp_011_1',
  crewId: 'crew_oak',
  title: 'Spring cleanup',
  scheduledDate: '2026-11-20',
  startTime: '08:00',
  durationMinutes: 120,
  priority: 'medium',
  lineItems: [{ serviceId: 'svc_mowing', quantity: 1 }],
  notes: '',
};

const getMessages = (value: unknown) => {
  const result = jobInputSchema.safeParse(value);

  return result.success ? [] : result.error.issues.map((issue) => issue.message);
};

describe('lineItemInputSchema quantity', () => {
  it.each([
    ['2', 2],
    [' 1.5 ', 1.5],
    [3, 3],
  ])('reads %j as %d', (input, expected) => {
    expect(lineItemInputSchema.parse({ serviceId: 'svc_mowing', quantity: input }).quantity).toBe(
      expected,
    );
  });

  it.each([
    ['', 'Enter a quantity'],
    ['two', 'Use a number, e.g. 2 or 1.5'],
    ['-1', 'Use a number, e.g. 2 or 1.5'],
    ['0', 'Quantity must be more than 0'],
    ['1.25', 'Use whole or half units, e.g. 1.5'],
    ['1001', 'Quantity must be at most 1,000'],
  ])('reports %j with "%s"', (input, message) => {
    const result = lineItemInputSchema.safeParse({ serviceId: 'svc_mowing', quantity: input });

    expect(result.error?.issues[0]?.message).toBe(message);
  });
});

describe('jobInputSchema', () => {
  it('accepts a valid job and trims text', () => {
    const job = jobInputSchema.parse({ ...validJob, title: '  Spring cleanup ', notes: ' Gate ' });

    expect(job.title).toBe('Spring cleanup');
    expect(job.notes).toBe('Gate');
  });

  it('allows a job without a crew', () => {
    expect(jobInputSchema.safeParse({ ...validJob, crewId: null }).success).toBe(true);
  });

  it('needs at least one service', () => {
    expect(getMessages({ ...validJob, lineItems: [] })).toEqual(['Add at least one service']);
  });

  it('marks the repeated service, not the first one', () => {
    const result = jobInputSchema.safeParse({
      ...validJob,
      lineItems: [
        { serviceId: 'svc_mowing', quantity: 1 },
        { serviceId: 'svc_edging', quantity: 1 },
        { serviceId: 'svc_mowing', quantity: 2 },
      ],
    });

    expect(result.error?.issues).toMatchObject([
      { path: ['lineItems', 2, 'serviceId'], message: 'This service is already in the list' },
    ]);
  });

  it.each([
    [{ durationMinutes: 0 }, 'Duration must be at least 15 minutes'],
    [{ durationMinutes: 50 }, 'Use 15-minute steps'],
    [{ durationMinutes: 615 }, 'Duration must be at most 10 hours'],
    [{ startTime: '24:00' }, 'Choose a start time'],
    [{ title: ' a ' }, 'Enter a title (at least 2 characters)'],
  ])('rejects %j', (patch, message) => {
    expect(getMessages({ ...validJob, ...patch })).toEqual([message]);
  });
});

describe('jobScheduleInputSchema', () => {
  it('needs a real calendar date', () => {
    expect(
      jobScheduleInputSchema.safeParse({ scheduledDate: '2026-11-31', crewId: null }).success,
    ).toBe(false);
    expect(
      jobScheduleInputSchema.safeParse({ scheduledDate: '2026-11-30', crewId: null }).success,
    ).toBe(true);
  });
});

describe('jobsBulkInputSchema', () => {
  it('removes duplicate job ids', () => {
    const input = jobsBulkInputSchema.parse({
      action: 'change_status',
      jobIds: ['job_1', 'job_2', 'job_1'],
      status: 'cancelled',
    });

    expect(input.jobIds).toEqual(['job_1', 'job_2']);
  });

  it('rejects an unknown action', () => {
    expect(jobsBulkInputSchema.safeParse({ action: 'delete', jobIds: ['job_1'] }).success).toBe(
      false,
    );
  });
});
