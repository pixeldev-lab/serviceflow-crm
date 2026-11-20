import { COMPANY_PROFILE, MINUTES_PER_DAY } from '../constants.ts';
import { padNumber } from '../helpers.ts';
import type { InvoiceSeedInterface, JobSeedInterface, RandomInterface } from '../types.ts';

const FIRST_INVOICE_NUMBER = 2001;
/** The most recent completed jobs stay uninvoiced to demo the "Create invoice" flow. */
const UNINVOICED_RECENT_JOBS = 4;

const getBusinessMinute = (random: RandomInterface, day: number): number =>
  Math.min(day * MINUTES_PER_DAY + random.int(9 * 60, 17 * 60), -30);

const getStatusAndPaidMinute = (
  random: RandomInterface,
  issueDay: number,
  dueDay: number,
): Pick<InvoiceSeedInterface, 'status' | 'paidMinute'> => {
  if (issueDay >= -4 && random.chance(0.6)) {
    return { status: 'draft', paidMinute: null };
  }

  const paidProbability = dueDay < 0 ? 0.88 : 0.35;

  if (!random.chance(paidProbability)) {
    return { status: 'sent', paidMinute: null };
  }

  const paidDay = Math.min(issueDay + random.int(1, COMPANY_PROFILE.paymentTermsDays + 5), -1);

  return { status: 'paid', paidMinute: getBusinessMinute(random, Math.max(paidDay, issueDay)) };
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
      const issueDay = Math.min(job.scheduledDay + random.int(0, 2), 0);
      const dueDay = issueDay + COMPANY_PROFILE.paymentTermsDays;
      const subtotalCents = job.totalCents;
      const taxCents = Math.round((subtotalCents * COMPANY_PROFILE.taxRateBps) / 10_000);
      // Same order of random calls as before sentMinute existed, so the rest of the data is stable.
      const createdMinute = getBusinessMinute(random, issueDay);
      const statusAndPaidMinute = getStatusAndPaidMinute(random, issueDay, dueDay);

      return {
        jobId: job.id,
        clientId: job.clientId,
        issueDay,
        dueDay,
        lineItems: job.lineItems,
        subtotalCents,
        taxCents,
        totalCents: subtotalCents + taxCents,
        createdMinute,
        ...statusAndPaidMinute,
        // Demo invoices are sent when created (the activity feed says the same).
        sentMinute: statusAndPaidMinute.status === 'draft' ? null : createdMinute,
      };
    })
    .sort((first, second) => first.createdMinute - second.createdMinute)
    .map((draft, index) => ({
      id: `inv_${padNumber(index + 1, 4)}`,
      number: `INV-${FIRST_INVOICE_NUMBER + index}`,
      ...draft,
    }));
};
