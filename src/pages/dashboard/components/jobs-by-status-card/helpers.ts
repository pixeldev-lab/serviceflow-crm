import { addDays, addMonths, getMonthStart } from '@shared/helpers';
import type { JobStatusType } from '@shared/types';

import { ROUTE_PATHS } from '@/navigation/route-paths';

import { buildListPath } from '../../helpers';

/** Jobs list with this status, scheduled in the month of `today`. */
export const buildMonthJobsPath = (status: JobStatusType, today: string): string =>
  buildListPath(ROUTE_PATHS.jobs, {
    status: [status],
    dateFrom: getMonthStart(today),
    dateTo: addDays(addMonths(today, 1), -1),
  });
