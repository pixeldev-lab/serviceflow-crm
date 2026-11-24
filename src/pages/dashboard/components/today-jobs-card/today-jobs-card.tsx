import { Button } from 'antd';
import { Link, useNavigate } from 'react-router';

import { CrewTag, EmptyState, JobStatusControl, ScheduleJobModal, SectionCard } from '@/components';
import { getTimeRange, pluralize } from '@/helpers';
import { useOriginState, useScheduleJob } from '@/hooks';
import { buildPath, ROUTE_PATHS } from '@/navigation/route-paths';

import { TODAY_FORMAT } from './constants';
import styles from './styles.module.css';
import type { TodayJobsCardPropsInterface } from './types';

/** Today's jobs by start time; the status changes in place. */
export const TodayJobsCard = (props: TodayJobsCardPropsInterface) => {
  const { jobs, today } = props;
  const navigate = useNavigate();
  const originState = useOriginState('Dashboard');
  const scheduleJob = useScheduleJob();
  const dayLabel = TODAY_FORMAT.format(new Date(`${today}T00:00:00Z`));

  return (
    <SectionCard
      id="today-jobs"
      title="Today's schedule"
      description={`${dayLabel} · ${pluralize(jobs.length, 'job')}`}
      extra={
        <Link to={ROUTE_PATHS.schedule} className={styles.headerLink}>
          Open schedule
        </Link>
      }
    >
      {jobs.length === 0 ? (
        <EmptyState
          illustration="schedule"
          isCompact
          title="No jobs today"
          description="Plan work for the week on the schedule."
          action={
            <Button onClick={() => void navigate(ROUTE_PATHS.schedule)}>Open schedule</Button>
          }
        />
      ) : (
        <ul className={styles.list}>
          {jobs.map((job) => (
            <li key={job.id} className={styles.item}>
              <span className={styles.time}>
                {getTimeRange(job.startTime, job.durationMinutes)}
              </span>
              <div className={styles.main}>
                {/* The link stretches over the whole row; the status control sits above it. */}
                <Link
                  to={buildPath.jobDetails(job.id)}
                  state={originState}
                  className={styles.titleLink}
                >
                  {job.title}
                </Link>
                <span className={styles.line}>
                  #{job.number} · {job.clientName} · {job.propertyCity}
                </span>
              </div>
              <span className={styles.crew}>
                <CrewTag name={job.crewName} color={job.crewColor} />
              </span>
              <span className={styles.status}>
                <JobStatusControl
                  jobId={job.id}
                  jobNumber={job.number}
                  status={job.status}
                  hasCrew={Boolean(job.crewId)}
                  onScheduleRequest={() => scheduleJob.requestSchedule(job)}
                />
              </span>
            </li>
          ))}
        </ul>
      )}
      <ScheduleJobModal scheduleJob={scheduleJob} />
    </SectionCard>
  );
};
