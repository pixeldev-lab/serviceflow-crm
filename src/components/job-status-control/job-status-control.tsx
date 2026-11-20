import type { JobStatusType } from '@shared/types';
import type { MenuProps } from 'antd';
import { Dropdown } from 'antd';
import type { MouseEvent } from 'react';

import { useChangeJobStatusMutation } from '@/api';
import { JOB_STATUS_LABELS } from '@/constants';
import { useToast } from '@/hooks';

import { JobStatusTag } from '../job-status-tag';
import { CHANGE_STATUS_GROUP_KEY } from './constants';
import { getStatusMenuItems } from './helpers';
import styles from './styles.module.css';
import type { JobStatusControlPropsInterface } from './types';

/** Status tag (or a custom trigger) that opens the allowed status changes; applies at once. */
export const JobStatusControl = (props: JobStatusControlPropsInterface) => {
  const { jobId, status, hasCrew, excludedStatuses, trigger } = props;
  const toast = useToast();
  const { mutate } = useChangeJobStatusMutation();
  const items = getStatusMenuItems(status, hasCrew, excludedStatuses);

  const handleMenuClick: MenuProps['onClick'] = ({ key, domEvent }) => {
    domEvent.stopPropagation();
    const next = key as JobStatusType;

    mutate(
      { jobId, status: next },
      {
        onSuccess: () => {
          toast.success(`Job marked as ${JOB_STATUS_LABELS[next].toLowerCase()}.`);
        },
        onError: (error) => {
          toast.error(error);
        },
      },
    );
  };

  const stopRowClick = (event: MouseEvent) => {
    event.stopPropagation();
  };

  if (items.length === 0) {
    return trigger ? null : <JobStatusTag status={status} />;
  }

  if (trigger) {
    const groupedItems = [
      {
        key: CHANGE_STATUS_GROUP_KEY,
        type: 'group' as const,
        label: 'Change status',
        children: items,
      },
    ];

    return (
      <Dropdown
        menu={{ items: groupedItems, onClick: handleMenuClick }}
        trigger={['click']}
        placement="bottomRight"
        autoFocus
      >
        {trigger}
      </Dropdown>
    );
  }

  return (
    // autoFocus moves focus into the menu, so arrow keys reach it.
    <Dropdown menu={{ items, onClick: handleMenuClick }} trigger={['click']} autoFocus>
      <button
        type="button"
        className={styles.trigger}
        onClick={stopRowClick}
        aria-label={`Status: ${JOB_STATUS_LABELS[status]}. Change status`}
      >
        <JobStatusTag status={status} hasMenu />
      </button>
    </Dropdown>
  );
};
