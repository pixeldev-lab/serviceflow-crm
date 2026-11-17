import type { BulkJobsResultInterface } from '@shared/types';

import { pluralize } from '@/helpers';

export const getResultMessage = (result: BulkJobsResultInterface): string =>
  result.updatedCount > 0
    ? `${pluralize(result.updatedCount, 'job')} updated.`
    : 'No jobs were changed.';

export const getSkippedDescription = (result: BulkJobsResultInterface): string =>
  result.skipped.map((item) => `#${item.number}: ${item.reason}`).join('\n');
