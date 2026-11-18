import { ArrowUpOutlined } from '@ant-design/icons';
import { Link } from 'react-router';

import { JobStatusTag } from '@/components';
import { getTimeRange } from '@/helpers';
import { useOriginState } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import styles from './styles.module.css';
import type { ScheduleJobCardPropsInterface } from './types';

/** A job inside a grid cell; the whole card opens the job. */
export const ScheduleJobCard = (props: ScheduleJobCardPropsInterface) => {
  const { job } = props;
  const timeRange = getTimeRange(job.startTime, job.durationMinutes);
  const originState = useOriginState('Schedule');

  return (
    <Link
      to={buildPath.jobDetails(job.id)}
      state={originState}
      className={styles.card}
      title={`#${job.number} ${job.title} · ${job.clientName}`}
    >
      <span className={styles.time}>
        {timeRange}
        {job.priority === 'high' && (
          <ArrowUpOutlined className={styles.priority} aria-label="High priority" />
        )}
      </span>
      <span className={styles.client}>{job.clientName}</span>
      <span className={styles.title}>{job.title}</span>
      <JobStatusTag status={job.status} />
    </Link>
  );
};
