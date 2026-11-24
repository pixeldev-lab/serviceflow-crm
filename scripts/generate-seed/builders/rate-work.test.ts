import { describe, expect, it } from 'vitest';

import type { InvoiceSeedInterface, JobSeedInterface } from '../types.ts';
import { buildVisits, getGrowth } from './rate-work.ts';

describe('getGrowth', () => {
  // Wednesday: -1 is Nov 17, -14 is Oct 29, -24 is Oct 15, -27 is Oct 12.
  const [visit] = buildVisits(new Date('2026-11-18T00:00:00Z'));

  const getVisit = () => {
    if (!visit) {
      throw new Error('No visit');
    }

    return visit;
  };

  it('compares the same days of two months and two windows of 30 days', () => {
    const invoices = [
      { paidMinute: -1 * 1440, totalCents: 150 },
      { paidMinute: -24 * 1440, totalCents: 100 },
      // Oct 29 is after the 18th: not a same day.
      { paidMinute: -14 * 1440, totalCents: 900 },
      { paidMinute: null, totalCents: 900 },
    ] as InvoiceSeedInterface[];
    const jobs = [
      { status: 'completed', scheduledDay: -1, totalCents: 300 },
      { status: 'completed', scheduledDay: -27, totalCents: 200 },
      { status: 'cancelled', scheduledDay: -2, totalCents: 900 },
    ] as JobSeedInterface[];

    expect(getGrowth(getVisit(), { jobs, invoices })).toMatchObject({
      revenue: 0.5,
      jobValue: 0.5,
    });
  });

  it('has no growth without a period before', () => {
    expect(getGrowth(getVisit(), { jobs: [], invoices: [] })).toEqual({
      revenue: null,
      jobValue: null,
      fullMonth: null,
    });
  });

  it('compares the last full month with the average of the four before', () => {
    const invoices = [
      { paidMinute: -24 * 1440, totalCents: 120 },
      // Sep 1 and Jun 1, then May 29 (not in the chart any more).
      { paidMinute: -56 * 1440, totalCents: 200 },
      { paidMinute: -122 * 1440, totalCents: 200 },
      { paidMinute: -123 * 1440, totalCents: 900 },
    ] as InvoiceSeedInterface[];

    expect(getGrowth(getVisit(), { jobs: [], invoices }).fullMonth).toBeCloseTo(0.2);
  });
});
