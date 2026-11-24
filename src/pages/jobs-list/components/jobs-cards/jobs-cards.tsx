import { Button, Checkbox, Typography } from 'antd';
import { Link } from 'react-router';

import {
  CrewTag,
  InfiniteScrollFooter,
  JobPriority,
  JobStatusControl,
  JobStatusTag,
} from '@/components';
import { formatDate, formatMoney, pluralize } from '@/helpers';
import { useOriginState } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import styles from './styles.module.css';
import type { JobsCardsPropsInterface } from './types';

export const JobsCards = (props: JobsCardsPropsInterface) => {
  const {
    jobs,
    total,
    hasMore,
    isLoadingMore,
    onLoadMore,
    isSelecting,
    selectedIds,
    onToggleSelecting,
    onToggleJob,
    onScheduleRequest,
  } = props;
  const linkState = useOriginState('Jobs');
  const countLabel = pluralize(total, 'job');

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <Typography.Text type="secondary" className={styles.count}>
          {countLabel}
        </Typography.Text>
        <Button type="link" size="small" onClick={onToggleSelecting} className={styles.select}>
          {isSelecting ? 'Done' : 'Select'}
        </Button>
      </div>
      <ul className={styles.list}>
        {jobs.map((job) => {
          const isSelected = selectedIds.includes(job.id);
          const meta = (
            <>
              <div className={styles.top}>
                <Typography.Text type="secondary" className={styles.number}>
                  #{job.number}
                </Typography.Text>
                {job.priority === 'high' && <JobPriority priority="high" />}
                <span className={styles.amount}>{formatMoney(job.totalCents)}</span>
              </div>
              <Typography.Text type="secondary" className={styles.line} ellipsis>
                {job.clientName} · {job.propertyCity}
              </Typography.Text>
              <div className={styles.bottom}>
                <span className={styles.line}>
                  {formatDate(job.scheduledDate)}, {job.startTime}
                </span>
                <CrewTag name={job.crewName} color={job.crewColor} />
              </div>
            </>
          );

          return (
            <li key={job.id}>
              {isSelecting ? (
                <div
                  role="checkbox"
                  aria-checked={isSelected}
                  tabIndex={0}
                  className={`${styles.card} ${styles.selectable} ${isSelected ? styles.selected : ''}`}
                  onClick={() => onToggleJob(job.id)}
                  onKeyDown={(event) => {
                    if (event.key === ' ' || event.key === 'Enter') {
                      event.preventDefault();
                      onToggleJob(job.id);
                    }
                  }}
                >
                  <div className={styles.selectRow}>
                    {/* Shows the state only; the whole card is the control. */}
                    <Checkbox checked={isSelected} tabIndex={-1} className={styles.checkbox} />
                    <Typography.Text strong ellipsis className={styles.title}>
                      {job.title}
                    </Typography.Text>
                    <JobStatusTag status={job.status} />
                  </div>
                  {meta}
                </div>
              ) : (
                <div className={styles.card}>
                  <div className={styles.titleRow}>
                    {/* The link stretches over the whole card; the status control sits above it. */}
                    <Link
                      to={buildPath.jobDetails(job.id)}
                      state={linkState}
                      className={styles.titleLink}
                    >
                      {job.title}
                    </Link>
                    <span className={styles.status}>
                      <JobStatusControl
                        jobId={job.id}
                        jobNumber={job.number}
                        status={job.status}
                        hasCrew={Boolean(job.crewId)}
                        scheduledDate={job.scheduledDate}
                        onScheduleRequest={() => onScheduleRequest(job)}
                      />
                    </span>
                  </div>
                  {meta}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <InfiniteScrollFooter
        loadedCount={jobs.length}
        hasMore={hasMore}
        isLoading={isLoadingMore}
        onLoadMore={onLoadMore}
        endLabel={`All ${countLabel} shown`}
      />
    </div>
  );
};
