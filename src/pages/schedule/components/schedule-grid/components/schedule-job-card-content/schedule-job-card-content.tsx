import { ArrowUpOutlined } from '@ant-design/icons';

import { JobStatusTag } from '@/components';
import { JOB_STATUS_LABELS } from '@/constants';
import { getTimeRange } from '@/helpers';

import styles from './styles.module.css';
import type { ScheduleJobCardContentPropsInterface } from './types';

/** What a grid card shows; shared by the card and the copy that follows the pointer while dragging. */
export const ScheduleJobCardContent = (props: ScheduleJobCardContentPropsInterface) => {
  const { job } = props;

  return (
    <span className={styles.content}>
      <span className={styles.time}>
        {getTimeRange(job.startTime, job.durationMinutes)}
        {job.priority === 'high' && (
          <ArrowUpOutlined className={styles.priority} aria-label="High priority" />
        )}
      </span>
      <span className={styles.client}>{job.clientName}</span>
      <span className={styles.title}>{job.title}</span>
      {/* Scheduled is what a job on the schedule normally is, so only other statuses show a tag. */}
      {job.status === 'scheduled' ? (
        <span className="visually-hidden">{JOB_STATUS_LABELS.scheduled}</span>
      ) : (
        <JobStatusTag status={job.status} />
      )}
    </span>
  );
};
