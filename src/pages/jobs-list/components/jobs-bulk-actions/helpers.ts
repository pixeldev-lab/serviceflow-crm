import type { BulkJobsResultInterface } from '@shared/types';

import { pluralize } from '@/helpers';

export const getResultMessage = (result: BulkJobsResultInterface): string => {
  if (result.updatedCount === 0) {
    return 'No jobs were changed.';
  }

  const updated = `${pluralize(result.updatedCount, 'job')} updated`;

  return result.scheduledCount > 0
    ? `${updated}, ${result.scheduledCount} scheduled.`
    : `${updated}.`;
};

export const getSkippedDescription = (result: BulkJobsResultInterface): string =>
  result.skipped.map((item) => `#${item.number}: ${item.reason}`).join('\n');
