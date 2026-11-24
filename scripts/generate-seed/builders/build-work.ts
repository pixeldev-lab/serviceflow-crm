import { RANDOM_SEED, WORK_ATTEMPTS } from '../constants.ts';
import { createRandom } from '../helpers.ts';
import type { WorkContextInterface, WorkInterface } from '../types.ts';
import { buildInvoices } from './build-invoices.ts';
import { buildJobs } from './build-jobs.ts';
import { buildVisits, rateWork } from './rate-work.ts';

/**
 * Jobs and invoices of the template. The dates move with the day a workspace is created, so the
 * dashboard's comparisons differ from day to day; the kept history shows a growing company on most.
 */
export const buildWork = (context: WorkContextInterface): WorkInterface => {
  const visits = buildVisits(context.today);
  let bestWork: WorkInterface = { jobs: [], invoices: [] };
  let bestRating = -Infinity;

  for (let attempt = 0; attempt < WORK_ATTEMPTS; attempt += 1) {
    const random = createRandom(RANDOM_SEED + attempt);
    const jobs = buildJobs({ ...context, random });
    const work = { jobs, invoices: buildInvoices(random, jobs) };
    const rating = rateWork(visits, work);

    if (rating > bestRating) {
      bestWork = work;
      bestRating = rating;
    }
  }

  return bestWork;
};
