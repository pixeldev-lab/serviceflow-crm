import { DownOutlined } from '@ant-design/icons';
import type { JobStatusType } from '@shared/types';
import type { MenuProps } from 'antd';
import { Dropdown } from 'antd';
import type { MouseEvent } from 'react';

import { useChangeJobStatusMutation } from '@/api';
import { JOB_STATUS_LABELS } from '@/constants';
import { useToast } from '@/hooks';

import { JobStatusTag } from '../job-status-tag';
import { getStatusMenuItems } from './helpers';
import styles from './styles.module.css';
import type { JobStatusControlPropsInterface } from './types';

/** Status tag that opens the allowed status changes; the change shows at once. */
export const JobStatusControl = (props: JobStatusControlPropsInterface) => {
  const { jobId, status, hasCrew } = props;
  const toast = useToast();
  const { mutate } = useChangeJobStatusMutation();
  const items = getStatusMenuItems(status, hasCrew);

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
    return <JobStatusTag status={status} />;
  }

  return (
    <Dropdown menu={{ items, onClick: handleMenuClick }} trigger={['click']}>
      <button
        type="button"
        className={styles.trigger}
        onClick={stopRowClick}
        aria-label={`Status: ${JOB_STATUS_LABELS[status]}. Change status`}
      >
        <JobStatusTag status={status} />
        <DownOutlined className={styles.icon} aria-hidden="true" />
      </button>
    </Dropdown>
  );
};
