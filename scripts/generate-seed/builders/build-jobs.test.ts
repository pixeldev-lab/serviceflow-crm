import { describe, expect, it } from 'vitest';

import {
  MAX_JOB_TOTAL_CENTS,
  MINUTES_PER_DAY,
  PAST_WEEKS,
  RANDOM_SEED,
  TARGET_COUNTS,
  WEEK_REVENUE_CENTS,
  WORKING_DAYS_PER_WEEK,
} from '../constants.ts';
import { createRandom, getWorkingDate } from '../helpers.ts';
import { buildClients } from './build-clients.ts';
import { buildInvoices } from './build-invoices.ts';
import { buildJobs } from './build-jobs.ts';

interface DatedTotalInterface {
  minute: number | null;
  totalCents: number;
}

const MONDAY = new Date('2026-11-23T00:00:00Z');
const SUNDAY = new Date('2026-11-29T00:00:00Z');

const generate = (today: Date) => {
  const random = createRandom(RANDOM_SEED);
  const { clients, properties } = buildClients(random);
  const jobs = buildJobs({ random, today, clients, properties });

  return { clients, jobs, invoices: buildInvoices(random, jobs) };
};

/** Totals per working week before today, the newest week first. */
const sumWeeks = (items: DatedTotalInterface[]): number[] => {
  const weekMinutes = WORKING_DAYS_PER_WEEK * MINUTES_PER_DAY;
  const totals = Array.from({ length: PAST_WEEKS }, () => 0);

  for (const { minute, totalCents } of items) {
    const week = minute === null ? -1 : Math.ceil(-minute / weekMinutes) - 1;

    if (week in totals) {
      totals[week] = (totals[week] ?? 0) + totalCents;
    }
  }

  return totals;
};

describe('getWorkingDate', () => {
  it.each([
    [MONDAY, -1, '2026-11-20'],
    [MONDAY, 4, '2026-11-27'],
    [MONDAY, 5, '2026-11-30'],
    [SUNDAY, -1, '2026-11-27'],
    [SUNDAY, 0, '2026-11-29'],
    [SUNDAY, 1, '2026-11-30'],
  ])('%s and %i working days: %s', (today, day, expected) => {
    expect(getWorkingDate(today, day).toISOString().slice(0, 10)).toBe(expected);
  });
});

describe.each([
  { weekday: 'Monday', today: MONDAY },
  { weekday: 'Sunday', today: SUNDAY },
])('demo data generated on a $weekday', ({ today }) => {
  const { clients, jobs, invoices } = generate(today);

  it('has every planned job, and no job is bigger than the limit', () => {
    expect(jobs).toHaveLength(TARGET_COUNTS.jobs);
    expect(Math.max(...jobs.map((job) => job.totalCents))).toBeLessThanOrEqual(MAX_JOB_TOTAL_CENTS);
  });

  it('keeps past work finished and future work open', () => {
    for (const job of jobs) {
      expect(['completed', 'cancelled'].includes(job.status)).toBe(job.scheduledDay < 0);
    }
  });

  it('orders the status history and starts it after the client was added', () => {
    const createdMinutes = new Map(clients.map((client) => [client.id, client.createdMinute]));

    for (const job of jobs) {
      const minutes = job.statusHistory.map((entry) => entry.minute);

      expect(minutes).toEqual([...minutes].sort((first, second) => first - second));
      expect(minutes[0]).toBeGreaterThan(createdMinutes.get(job.clientId) ?? 0);
    }
  });

  it('has invoices in every status and pays none in the future', () => {
    expect(new Set(invoices.map((invoice) => invoice.status))).toEqual(
      new Set(['draft', 'sent', 'paid']),
    );
    for (const { issueDay, paidMinute } of invoices) {
      expect(issueDay).toBeLessThan(0);
      expect(paidMinute ?? -1).toBeLessThan(0);
    }
  });

  it('levels the completed work of every week and the payments of every four weeks', () => {
    const completedWeeks = sumWeeks(
      jobs.map((job) => ({
        minute: job.status === 'completed' ? job.scheduledDay * MINUTES_PER_DAY : null,
        totalCents: job.totalCents,
      })),
    );
    const paidWeeks = sumWeeks(
      invoices.map(({ paidMinute, totalCents }) => ({ minute: paidMinute, totalCents })),
    );

    for (const cents of completedWeeks) {
      expect(Math.abs(cents / WEEK_REVENUE_CENTS - 1)).toBeLessThan(0.25);
    }

    // The oldest weeks have jobs but no payments yet; the newest jobs are not paid yet.
    for (let start = 1; start + 4 <= PAST_WEEKS - 3; start += 1) {
      const dollars =
        paidWeeks.slice(start, start + 4).reduce((sum, cents) => sum + cents, 0) / 100;

      expect(dollars).toBeGreaterThan(17_000);
      expect(dollars).toBeLessThan(30_000);
    }
  });
});
