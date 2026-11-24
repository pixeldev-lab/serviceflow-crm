import { EditOutlined } from '@ant-design/icons';
import { JOB_LOCKED_STATUSES } from '@shared/constants';
import { Button, Typography } from 'antd';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { useJobQuery } from '@/api';
import {
  BackLink,
  HoverTooltip,
  JobStatusControl,
  PageHeader,
  RecordErrorState,
  ScheduleJobModal,
} from '@/components';
import { formatDate, getTimeRange } from '@/helpers';
import { useBackLink, useOriginState, useScheduleJob } from '@/hooks';
import { buildPath, ROUTE_PATHS } from '@/navigation/route-paths';

import {
  CreateInvoiceButton,
  JobDetailsSkeleton,
  JobInfoCard,
  JobInvoiceCard,
  JOB_NEXT_STEP_ID,
  JobNextStep,
  JobPhotosCard,
  JobServicesCard,
  JobTimelineCard,
} from './components';
import { toJobListItem } from './helpers';
import styles from './styles.module.css';

export const JobDetailsPage = () => {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const jobQuery = useJobQuery(id);
  const backLink = useBackLink(ROUTE_PATHS.jobs, 'Jobs');
  const scheduleJob = useScheduleJob();
  // The schedule dialog gives the focus back to what opened it.
  const [isScheduledFromMenu, setIsScheduledFromMenu] = useState(false);
  const originState = useOriginState(jobQuery.data ? `Job #${jobQuery.data.job.number}` : 'Job');

  const handleEdit = () => {
    void navigate(buildPath.jobEdit(id), { state: originState });
  };

  const handleRetry = () => {
    void jobQuery.refetch();
  };

  const handleBack = () => {
    void navigate(backLink.path, { state: backLink.state });
  };

  if (jobQuery.isPending) {
    return <JobDetailsSkeleton />;
  }

  if (jobQuery.isError) {
    return (
      <RecordErrorState
        recordName="Job"
        error={jobQuery.error}
        onRetry={handleRetry}
        isRetrying={jobQuery.isRefetching}
        action={<Button onClick={handleBack}>Back to {backLink.label}</Button>}
      />
    );
  }

  const details = jobQuery.data;
  const { job, client } = details;
  const isLocked = JOB_LOCKED_STATUSES.includes(job.status);

  const handleMenuScheduleRequest = () => {
    setIsScheduledFromMenu(true);
    scheduleJob.requestSchedule(toJobListItem(details));
  };

  const handleStepScheduleRequest = () => {
    setIsScheduledFromMenu(false);
    scheduleJob.requestSchedule(toJobListItem(details));
  };

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow={<BackLink link={backLink} />}
        documentTitle={`Job #${job.number}`}
        title={
          <span className={styles.title}>
            <Typography.Text type="secondary" className={styles.number}>
              #{job.number}
            </Typography.Text>
            <span>{job.title}</span>
            <JobStatusControl
              jobId={job.id}
              jobNumber={job.number}
              status={job.status}
              hasCrew={Boolean(job.crewId)}
              scheduledDate={job.scheduledDate}
              onScheduleRequest={handleMenuScheduleRequest}
            />
          </span>
        }
        description={
          <span className={styles.subtitle}>
            <span>{client.name}</span>
            <span>
              {formatDate(job.scheduledDate)}, {getTimeRange(job.startTime, job.durationMinutes)}
            </span>
          </span>
        }
        extra={
          <div className={styles.headerActions}>
            <HoverTooltip
              title={isLocked ? 'Completed and cancelled jobs cannot be edited' : undefined}
            >
              <Button icon={<EditOutlined />} onClick={handleEdit} disabled={isLocked}>
                Edit
              </Button>
            </HoverTooltip>
            <JobNextStep job={job} onScheduleRequest={handleStepScheduleRequest} />
            {job.status === 'completed' && !details.invoice && (
              <CreateInvoiceButton jobId={job.id} linkState={originState} />
            )}
          </div>
        }
      />
      {/* Two columns on desktop; on narrow screens the order puts details first. */}
      <div className={styles.columns}>
        <div className={styles.column}>
          <div className={styles.servicesSlot}>
            <JobServicesCard job={job} />
          </div>
          {job.notes && (
            <div className={`${styles.notes} ${styles.notesSlot}`}>
              <Typography.Text type="secondary" className={styles.notesLabel}>
                Notes for the crew
              </Typography.Text>
              <Typography.Paragraph className={styles.notesText}>{job.notes}</Typography.Paragraph>
            </div>
          )}
          <div className={styles.photosSlot}>
            {/* Another job starts with its own card: uploads in progress belong to this one. */}
            <JobPhotosCard key={job.id} job={job} />
          </div>
        </div>
        <div className={styles.column}>
          <div className={styles.infoSlot}>
            <JobInfoCard details={details} linkState={originState} />
          </div>
          <div className={styles.timelineSlot}>
            <JobTimelineCard history={job.statusHistory} />
          </div>
          <div className={styles.invoiceSlot}>
            <JobInvoiceCard
              invoice={details.invoice}
              jobId={job.id}
              jobStatus={job.status}
              linkState={originState}
            />
          </div>
        </div>
      </div>
      <ScheduleJobModal
        scheduleJob={scheduleJob}
        getFocusTargetId={isScheduledFromMenu ? undefined : () => JOB_NEXT_STEP_ID}
      />
    </div>
  );
};
