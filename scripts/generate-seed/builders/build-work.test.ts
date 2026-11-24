import { describe, expect, it } from 'vitest';

import {
  MAX_OVERDUE_INVOICES,
  MIN_OVERDUE_INVOICES,
  RANDOM_SEED,
  RATED_FROM_DAY_OF_MONTH,
} from '../constants.ts';
import { createRandom } from '../helpers.ts';
import { buildClients } from './build-clients.ts';
import { buildWork } from './build-work.ts';
import { buildVisits, getGrowth, getOverdueCount } from './rate-work.ts';

const getShare = (values: (number | null)[]): number =>
  values.filter((value) => value !== null && value > 0).length / values.length;

describe.each(['2026-11-24', '2027-04-18'])('demo work generated on %s', (date) => {
  const today = new Date(`${date}T00:00:00Z`);
  const clients = buildClients(createRandom(RANDOM_SEED));
  const work = buildWork({ today, ...clients });
  const visits = buildVisits(today);

  it('shows a growing average job value on most days', () => {
    expect(getShare(visits.map((visit) => getGrowth(visit, work).jobValue))).toBeGreaterThan(0.8);
  });

  it('shows growing revenue on most days after the start of a month', () => {
    const visitsWithPayments = visits.filter(
      (visit) => visit.dayOfMonth >= RATED_FROM_DAY_OF_MONTH,
    );

    expect(
      getShare(visitsWithPayments.map((visit) => getGrowth(visit, work).revenue)),
    ).toBeGreaterThan(0.7);
  });

  it('shows the last full month above the months before on most days', () => {
    expect(getShare(visits.map((visit) => getGrowth(visit, work).fullMonth))).toBeGreaterThan(0.7);
  });

  it('shows both comparisons growing on the first day', () => {
    const growth = visits.slice(0, 1).map((visit) => getGrowth(visit, work));

    expect(growth[0]?.revenue).toBeGreaterThan(0);
    expect(growth[0]?.jobValue).toBeGreaterThan(0);
  });

  it('has some overdue invoices on the first day', () => {
    const counts = visits.slice(0, 1).map((visit) => getOverdueCount(visit, work));

    expect(counts[0]).toBeGreaterThanOrEqual(MIN_OVERDUE_INVOICES);
    expect(counts[0]).toBeLessThanOrEqual(MAX_OVERDUE_INVOICES);
  });
});
