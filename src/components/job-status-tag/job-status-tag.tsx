import { JOB_STATUS_LABELS } from '@/constants';

import { StatusTag } from '../status-tag';
import { JOB_STATUS_COLORS } from './constants';
import type { JobStatusTagPropsInterface } from './types';

export const JobStatusTag = (props: JobStatusTagPropsInterface) => {
  const { status, hasMenu } = props;

  return (
    <StatusTag
      color={JOB_STATUS_COLORS[status]}
      label={JOB_STATUS_LABELS[status]}
      hasMenu={hasMenu}
    />
  );
};
