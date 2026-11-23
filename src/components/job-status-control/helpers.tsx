import { JOB_STATUS_TRANSITIONS } from '@shared/constants';
import { getJobStatusChangeError } from '@shared/helpers';
import type { JobStatusType } from '@shared/types';

import { JobStatusOption } from '../job-status-option';
import type { StatusMenuItemsType } from '../status-menu-button';

export const getJobStatusControlId = (jobId: string): string => `job-status-${jobId}`;

/**
 * Allowed next statuses as coloured tags, except the excluded ones; one that needs a crew says
 * that it asks for it.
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
        label: <JobStatusOption status={next} hint={needsCrew ? 'choose a crew' : undefined} />,
      };
    });
