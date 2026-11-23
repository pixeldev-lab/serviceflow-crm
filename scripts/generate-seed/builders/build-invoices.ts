import { COMPANY_PROFILE, MINUTES_PER_DAY } from '../constants.ts';
import { padNumber } from '../helpers.ts';
import type { InvoiceSeedInterface, JobSeedInterface, RandomInterface } from '../types.ts';

const FIRST_INVOICE_NUMBER = 2001;
/** The most recent completed jobs stay uninvoiced to demo the "Create invoice" flow. */
const UNINVOICED_RECENT_JOBS = 4;

/** The newest invoices are still drafts. */
const DRAFT_INVOICES = 2;
/** Small invoices (before tax) are sometimes left unpaid; a large one would dent its month. */
const UNPAID_SHARE = 0.22;
const UNPAID_MAX_SUBTOTAL_CENTS = 90_000;
/**
 * Working days from the job to its invoice, and from the invoice to its payment. Wider ranges move
 * whole jobs between weeks, so the revenue gets less level.
 */
const ISSUE_DAYS: [number, number] = [1, 2];
const PAYMENT_DAYS: [number, number] = [4, 6];

const getBusinessMinute = (random: RandomInterface, day: number): number =>
  day * MINUTES_PER_DAY + random.int(9 * 60, 17 * 60);

/** NULL when the invoice is left unpaid or its payment would still be ahead. */
const getPaidMinute = (
  random: RandomInterface,
  issueDay: number,
  subtotalCents: number,
): number | null => {
  const paidMinute = getBusinessMinute(
    random,
    issueDay + random.int(PAYMENT_DAYS[0], PAYMENT_DAYS[1]),
  );
  const isUnpaid = random.chance(UNPAID_SHARE) && subtotalCents <= UNPAID_MAX_SUBTOTAL_CENTS;

  return isUnpaid || paidMinute >= 0 ? null : paidMinute;
};

export const buildInvoices = (
  random: RandomInterface,
  jobs: JobSeedInterface[],
): InvoiceSeedInterface[] => {
  const invoicedJobs = jobs
    .filter((job) => job.status === 'completed')
    .sort((first, second) => second.scheduledDay - first.scheduledDay)
    .slice(UNINVOICED_RECENT_JOBS)
    .reverse();

  return invoicedJobs
    .map((job) => {
      const issueDay = Math.min(job.scheduledDay + random.int(ISSUE_DAYS[0], ISSUE_DAYS[1]), -1);
      const subtotalCents = job.totalCents;
      const taxCents = Math.round((subtotalCents * COMPANY_PROFILE.taxRateBps) / 10_000);

      return {
        jobId: job.id,
        clientId: job.clientId,
        issueDay,
        // The gap is in calendar days (see `DUE_DATE_SQL` of the Worker's workspace service).
        dueDay: issueDay + COMPANY_PROFILE.paymentTermsDays,
        lineItems: job.lineItems,
        subtotalCents,
        taxCents,
        totalCents: subtotalCents + taxCents,
        createdMinute: getBusinessMinute(random, issueDay),
        paidMinute: getPaidMinute(random, issueDay, subtotalCents),
      };
    })
    .sort((first, second) => first.createdMinute - second.createdMinute)
    .map((draft, index, drafts) => {
      const isDraft = index >= drafts.length - DRAFT_INVOICES;
      const paidMinute = isDraft ? null : draft.paidMinute;

      return {
        id: `inv_${padNumber(index + 1, 4)}`,
        number: `INV-${FIRST_INVOICE_NUMBER + index}`,
        ...draft,
        status: isDraft ? 'draft' : paidMinute === null ? 'sent' : 'paid',
        // Demo invoices are sent when created (the activity feed says the same).
        sentMinute: isDraft ? null : draft.createdMinute,
        paidMinute,
      };
    });
};
