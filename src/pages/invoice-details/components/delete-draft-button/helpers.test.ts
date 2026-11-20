import { describe, expect, it } from 'vitest';

import { getJobRedirect } from './helpers';

describe('getJobRedirect', () => {
  it('returns to the job with its own origin when the invoice was opened from it', () => {
    const jobState = { from: { path: '/schedule?date=2026-11-16', label: 'Schedule' } };

    expect(
      getJobRedirect('job_1', { path: '/jobs/job_1', label: 'Job #1181', state: jobState }),
    ).toEqual({ path: '/jobs/job_1', state: jobState });
  });

  it('opens the job with the invoice origin otherwise', () => {
    const invoiceState = { from: { path: '/invoices?status=draft', label: 'Invoices' } };

    expect(
      getJobRedirect('job_1', {
        path: '/invoices?status=draft',
        label: 'Invoices',
        routeState: invoiceState,
      }),
    ).toEqual({ path: '/jobs/job_1', state: invoiceState });
  });
});
