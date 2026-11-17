import { ArrowLeftOutlined, EditOutlined } from '@ant-design/icons';
import { JOB_LOCKED_STATUSES } from '@shared/constants';
import { Button, Tooltip, Typography } from 'antd';
import { Link, useNavigate, useParams } from 'react-router';

import { isApiRequestError, useJobQuery } from '@/api';
import { ErrorState, JobStatusControl, PageHeader } from '@/components';
import { formatDate, getTimeRange } from '@/helpers';
import { buildPath, ROUTE_PATHS } from '@/navigation/route-paths';

import {
  JobDetailsSkeleton,
  JobInfoCard,
  JobInvoiceCard,
  JobNextStep,
  JobPhotosCard,
  JobServicesCard,
  JobTimelineCard,
} from './components';
import styles from './styles.module.css';

export const JobDetailsPage = () => {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const jobQuery = useJobQuery(id);

  const handleEdit = () => {
    void navigate(buildPath.jobEdit(id));
  };

  const handleRetry = () => {
    void jobQuery.refetch();
  };

  const handleBackToJobs = () => {
    void navigate(ROUTE_PATHS.jobs);
  };

  if (jobQuery.isPending) {
    return <JobDetailsSkeleton />;
  }

  if (jobQuery.isError) {
    const isNotFound = isApiRequestError(jobQuery.error) && jobQuery.error.code === 'NOT_FOUND';

    return (
      <ErrorState
        error={jobQuery.error}
        onRetry={isNotFound ? undefined : handleRetry}
        isRetrying={jobQuery.isRefetching}
        action={<Button onClick={handleBackToJobs}>Back to jobs</Button>}
      />
    );
  }

  const details = jobQuery.data;
  const { job, client } = details;
  const isLocked = JOB_LOCKED_STATUSES.includes(job.status);

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow={
          <Link to={ROUTE_PATHS.jobs} className={styles.back}>
            <ArrowLeftOutlined aria-hidden="true" /> Jobs
          </Link>
        }
        title={
          <span className={styles.title}>
            <Typography.Text type="secondary" className={styles.number}>
              #{job.number}
            </Typography.Text>
            <span>{job.title}</span>
            <JobStatusControl jobId={job.id} status={job.status} hasCrew={Boolean(job.crewId)} />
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
          <>
            <Tooltip title={isLocked ? 'Completed and cancelled jobs cannot be edited' : undefined}>
              <Button icon={<EditOutlined />} onClick={handleEdit} disabled={isLocked}>
                Edit
              </Button>
            </Tooltip>
            <JobNextStep job={job} />
          </>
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
            <JobPhotosCard photos={job.photos} />
          </div>
        </div>
        <div className={styles.column}>
          <div className={styles.infoSlot}>
            <JobInfoCard details={details} />
          </div>
          <div className={styles.timelineSlot}>
            <JobTimelineCard history={job.statusHistory} />
          </div>
          <div className={styles.invoiceSlot}>
            <JobInvoiceCard invoice={details.invoice} jobStatus={job.status} />
          </div>
        </div>
      </div>
    </div>
  );
};
