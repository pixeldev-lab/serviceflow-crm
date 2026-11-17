import { JOB_PRIORITY_LABELS } from '@/constants';

import { PRIORITY_ICONS } from './constants';
import styles from './styles.module.css';
import type { JobPriorityPropsInterface } from './types';

export const JobPriority = (props: JobPriorityPropsInterface) => {
  const { priority } = props;
  const Icon = PRIORITY_ICONS[priority];

  return (
    <span className={`${styles.priority} ${styles[priority]}`}>
      <Icon aria-hidden="true" />
      {JOB_PRIORITY_LABELS[priority]}
    </span>
  );
};
