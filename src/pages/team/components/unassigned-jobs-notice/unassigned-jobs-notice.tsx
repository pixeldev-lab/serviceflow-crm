import { Alert } from 'antd';
import { Link } from 'react-router';

import { pluralize } from '@/helpers';

import { buildUnassignedJobsPath } from './helpers';
import styles from './styles.module.css';
import type { UnassignedJobsNoticePropsInterface } from './types';

/** Open jobs without a crew do not count towards any crew's workload. */
export const UnassignedJobsNotice = (props: UnassignedJobsNoticePropsInterface) => {
  const { count } = props;

  return (
    <Alert
      type="info"
      showIcon
      className={styles.notice}
      title={`${pluralize(count, 'open job')} ${count === 1 ? 'has' : 'have'} no crew yet`}
      description="They are not part of any crew's workload until a crew is assigned."
      action={
        <Link to={buildUnassignedJobsPath()} className={styles.link}>
          Review jobs
        </Link>
      }
    />
  );
};
