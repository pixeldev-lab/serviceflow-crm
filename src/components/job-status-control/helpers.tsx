import { JOB_STATUS_TRANSITIONS } from '@shared/constants';
import { getJobStatusChangeError } from '@shared/helpers';
import type { JobStatusType } from '@shared/types';

import { JobStatusOption } from '../job-status-option';
import type { StatusMenuItemsType } from './types';

/**
 * Allowed next statuses as coloured tags, except the excluded ones; one that needs a crew is
 * shown but disabled with the reason.
 */
export const getStatusMenuItems = (
  status: JobStatusType,
  hasCrew: boolean,
  excludedStatuses: readonly JobStatusType[] = [],
): StatusMenuItemsType =>
  JOB_STATUS_TRANSITIONS[status]
    .filter((next) => !excludedStatuses.includes(next))
    .map((next) => {
      const needsCrew = getJobStatusChangeError(status, next, hasCrew) === 'needs_crew';

      return {
        key: next,
        disabled: needsCrew,
        label: (
          <JobStatusOption status={next} hint={needsCrew ? 'assign a crew first' : undefined} />
        ),
      };
    });
