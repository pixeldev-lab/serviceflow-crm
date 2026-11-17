import { Tag } from 'antd';

import { JOB_STATUS_LABELS } from '@/constants';

import { JOB_STATUS_COLORS } from './constants';
import type { JobStatusTagPropsInterface } from './types';

export const JobStatusTag = (props: JobStatusTagPropsInterface) => {
  const { status } = props;

  return (
    <Tag color={JOB_STATUS_COLORS[status]} variant="filled">
      {JOB_STATUS_LABELS[status]}
    </Tag>
  );
};
