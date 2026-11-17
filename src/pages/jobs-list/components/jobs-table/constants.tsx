import type { JobListItemInterface } from '@shared/types';
import { Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Link } from 'react-router';

import { CrewTag, JobPriority, JobStatusControl } from '@/components';
import { formatDate, formatMoney, getTimeRange } from '@/helpers';
import { buildPath } from '@/navigation/route-paths';

import styles from './styles.module.css';

/** Column keys that map to API sort fields. */
export const SORTABLE_COLUMNS = {
  number: 'number',
  clientName: 'clientName',
  scheduledDate: 'scheduledDate',
  status: 'status',
  priority: 'priority',
  totalCents: 'totalCents',
} as const;

export const JOB_COLUMNS: ColumnsType<JobListItemInterface> = [
  {
    key: SORTABLE_COLUMNS.number,
    title: 'Job',
    sorter: true,
    className: styles.truncatedCell,
    render: (_, job) => (
      <div className={styles.stack}>
        <Typography.Text type="secondary" className={styles.small}>
          #{job.number}
        </Typography.Text>
        <Link
          to={buildPath.jobDetails(job.id)}
          className={styles.title}
          title={job.title}
          onClick={(event) => event.stopPropagation()}
        >
          {job.title}
        </Link>
      </div>
    ),
  },
  {
    key: SORTABLE_COLUMNS.clientName,
    title: 'Client',
    sorter: true,
    width: 180,
    className: styles.truncatedCell,
    render: (_, job) => (
      <div className={styles.stack}>
        <span className={styles.ellipsis} title={job.clientName}>
          {job.clientName}
        </span>
        <Typography.Text type="secondary" className={`${styles.small} ${styles.ellipsis}`}>
          {job.propertyLabel} · {job.propertyCity}
        </Typography.Text>
      </div>
    ),
  },
  {
    key: SORTABLE_COLUMNS.scheduledDate,
    title: 'Scheduled',
    sorter: true,
    width: 215,
    className: styles.truncatedCell,
    render: (_, job) => (
      <div className={styles.stack}>
        <span>
          {formatDate(job.scheduledDate)}
          <Typography.Text type="secondary" className={styles.small}>
            {' '}
            {getTimeRange(job.startTime, job.durationMinutes)}
          </Typography.Text>
        </span>
        <span className={styles.small}>
          <CrewTag name={job.crewName} color={job.crewColor} />
        </span>
      </div>
    ),
  },
  {
    key: SORTABLE_COLUMNS.status,
    title: 'Status',
    sorter: true,
    width: 140,
    render: (_, job) => (
      <JobStatusControl jobId={job.id} status={job.status} hasCrew={Boolean(job.crewId)} />
    ),
  },
  {
    key: SORTABLE_COLUMNS.priority,
    title: 'Priority',
    sorter: true,
    width: 100,
    render: (_, job) => <JobPriority priority={job.priority} />,
  },
  {
    key: SORTABLE_COLUMNS.totalCents,
    title: 'Total',
    sorter: true,
    align: 'right',
    width: 100,
    render: (_, job) => <strong>{formatMoney(job.totalCents)}</strong>,
  },
];
