import { JOB_STATUS_TRANSITIONS } from '@shared/constants';
import { getJobStatusChangeError } from '@shared/helpers';
import type { JobStatusType } from '@shared/types';
import type { MenuProps } from 'antd';

import { JOB_STATUS_LABELS } from '@/constants';

type MenuItemsType = NonNullable<MenuProps['items']>;

/** Allowed next statuses; one that needs a crew is shown but disabled with the reason. */
export const getStatusMenuItems = (status: JobStatusType, hasCrew: boolean): MenuItemsType =>
  JOB_STATUS_TRANSITIONS[status].map((next) => {
    const needsCrew = getJobStatusChangeError(status, next, hasCrew) === 'needs_crew';

    return {
      key: next,
      disabled: needsCrew,
      label: needsCrew
        ? `${JOB_STATUS_LABELS[next]} — assign a crew first`
        : `Mark as ${JOB_STATUS_LABELS[next].toLowerCase()}`,
    };
  });
