import { PlusOutlined } from '@ant-design/icons';
import { Button, Typography } from 'antd';
import { Link, useNavigate } from 'react-router';

import { CrewTag, EmptyState, JobPriority, JobStatusControl } from '@/components';
import { getTimeRange, pluralize } from '@/helpers';
import { useOriginState } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import { buildNewJobPath, formatDayLabel, formatUnassignedCount } from '../../helpers';
import { JobActionsMenu } from '../job-actions-menu';
import styles from './styles.module.css';
import type { ScheduleAgendaPropsInterface } from './types';

/** Mobile and tablet: jobs of one day in time order (one column on mobile, two on tablet). */
export const ScheduleAgenda = (props: ScheduleAgendaPropsInterface) => {
  const { date, jobs, onMoveRequest, onScheduleRequest } = props;
  const navigate = useNavigate();
  const newJobPath = buildNewJobPath({ date });
  const unassignedCount = jobs.filter((job) => !job.crewId).length;
  const originState = useOriginState('Schedule');

  return (
    <section className={styles.root} aria-labelledby="schedule-agenda-title">
      <div className={styles.header}>
        <div>
          <h3 id="schedule-agenda-title" className={styles.title}>
            {formatDayLabel(date)}
          </h3>
          <Typography.Text type="secondary" className={styles.count}>
            {pluralize(jobs.length, 'job')}
            {unassignedCount > 0 && ` · ${formatUnassignedCount(unassignedCount)}`}
          </Typography.Text>
        </div>
        <Button
          icon={<PlusOutlined />}
          onClick={() => void navigate(newJobPath, { state: originState })}
        >
          Add job
        </Button>
      </div>
      {jobs.length === 0 ? (
        <EmptyState
          illustration="schedule"
          isCompact
          title="No jobs on this day"
          description="Add a job or pick another day."
        />
      ) : (
        <ul className={styles.list}>
          {jobs.map((job) => (
            <li key={job.id} className={styles.card}>
              <div className={styles.top}>
                <span className={styles.time}>
                  {getTimeRange(job.startTime, job.durationMinutes)}
                </span>
                <CrewTag name={job.crewName} color={job.crewColor} />
              </div>
              {/* The link stretches over the whole card; the status control sits above it. */}
              <Link
                to={buildPath.jobDetails(job.id)}
                state={originState}
                className={styles.titleLink}
              >
                {job.title}
              </Link>
              <Typography.Text type="secondary" className={styles.line} ellipsis>
                {job.clientName} · {job.propertyCity}
              </Typography.Text>
              <div className={styles.bottom}>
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
                <span className={styles.actions}>
                  {job.priority === 'high' && <JobPriority priority="high" />}
                  <JobActionsMenu job={job} onMoveRequest={onMoveRequest} />
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
