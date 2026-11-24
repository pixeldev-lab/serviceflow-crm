import type { JobsListQueryType } from '@shared/schemas';
import type { JobListItemInterface } from '@shared/types';
import type { TableColumnsType } from 'antd';
import { Typography } from 'antd';
import type { ColumnsType, SorterResult } from 'antd/es/table/interface';
import { Link } from 'react-router';

import { CrewTag, JobPriority, JobStatusControl } from '@/components';
import { formatDate, formatMoney, getTimeRange } from '@/helpers';
import type { BackLinkStateInterface, ScheduleJobHandlerType } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import { SORTABLE_COLUMNS } from './constants';
import styles from './styles.module.css';

type SortFieldType = JobsListQueryType['sortBy'];

const isSortField = (key: unknown): key is SortFieldType =>
  Object.values<unknown>(SORTABLE_COLUMNS).includes(key);

const toAntOrder = (params: JobsListQueryType) =>
  params.sortOrder === 'asc' ? ('ascend' as const) : ('descend' as const);

export const withSortOrder = (
  columns: TableColumnsType<JobListItemInterface>,
  params: JobsListQueryType,
): TableColumnsType<JobListItemInterface> =>
  columns.map((column) =>
    column.sorter
      ? { ...column, sortOrder: column.key === params.sortBy ? toAntOrder(params) : null }
      : column,
  );

/** Table sorter → URL sort; clearing the sort returns to the default (open jobs first). */
export const toSortParams = (
  sorter: SorterResult<JobListItemInterface> | SorterResult<JobListItemInterface>[],
): Pick<JobsListQueryType, 'sortBy' | 'sortOrder'> => {
  const activeSorter = Array.isArray(sorter) ? sorter[0] : sorter;

  if (!activeSorter?.order || !isSortField(activeSorter.columnKey)) {
    return { sortBy: 'openFirst', sortOrder: 'desc' };
  }

  return {
    sortBy: activeSorter.columnKey,
    sortOrder: activeSorter.order === 'ascend' ? 'asc' : 'desc',
  };
};

/** Table columns; links carry `linkState`, so the opened page returns to this list. */
export const getJobColumns = (
  linkState: BackLinkStateInterface,
  onScheduleRequest: ScheduleJobHandlerType,
): ColumnsType<JobListItemInterface> => [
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
          state={linkState}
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
    width: 156,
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
    width: 200,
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
    width: 124,
    render: (_, job) => (
      <JobStatusControl
        jobId={job.id}
        jobNumber={job.number}
        status={job.status}
        hasCrew={Boolean(job.crewId)}
        scheduledDate={job.scheduledDate}
        onScheduleRequest={() => onScheduleRequest(job)}
      />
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
    width: 110,
    render: (_, job) => <strong>{formatMoney(job.totalCents)}</strong>,
  },
];
