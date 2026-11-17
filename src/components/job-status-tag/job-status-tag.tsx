import { DownOutlined } from '@ant-design/icons';
import { Tag } from 'antd';

import { JOB_STATUS_LABELS } from '@/constants';

import { JOB_STATUS_COLORS } from './constants';
import styles from './styles.module.css';
import type { JobStatusTagPropsInterface } from './types';

export const JobStatusTag = (props: JobStatusTagPropsInterface) => {
  const { status, hasMenu = false } = props;

  return (
    <Tag color={JOB_STATUS_COLORS[status]} variant="filled" className={styles.tag}>
      {JOB_STATUS_LABELS[status]}
      {hasMenu && <DownOutlined className={styles.caret} aria-hidden="true" />}
    </Tag>
  );
};
