import { getTodayUtc } from '@shared/helpers';
import type { ClientStatsInterface } from '@shared/types';

import { formatDate } from '@/helpers';

import type { VisitStatInterface } from './types';

/** The next job with the last one as a hint; the last job when nothing is planned. */
export const getVisitStat = (stats: ClientStatsInterface): VisitStatInterface => {
  const { nextJobDate, lastJobDate } = stats;

  if (nextJobDate) {
    return {
      label: 'Next job',
      value: formatDate(nextJobDate),
      hint: lastJobDate ? `Last ${formatDate(lastJobDate)}` : 'No earlier jobs',
    };
  }

  if (!lastJobDate) {
    return { label: 'Last job', value: '—', hint: 'None yet' };
  }

  return {
    label: 'Last job',
    value: formatDate(lastJobDate),
    // A job of today may still be ahead, so it does not say that nothing is coming.
    hint: lastJobDate === getTodayUtc() ? 'Today' : 'No upcoming jobs',
  };
};
