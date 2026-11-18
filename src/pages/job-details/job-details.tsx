import { EditOutlined } from '@ant-design/icons';
import { JOB_LOCKED_STATUSES } from '@shared/constants';
import { Button, Tooltip, Typography } from 'antd';
import { useNavigate, useParams } from 'react-router';

import { isApiRequestError, useJobQuery } from '@/api';
import { BackLink, ErrorState, JobStatusControl, PageHeader } from '@/components';
import { formatDate, getTimeRange } from '@/helpers';
import { useBackLink, useOriginState } from '@/hooks';
import { buildPath, ROUTE_PATHS } from '@/navigation/route-paths';

import {
  CreateInvoiceButton,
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
  const backLink = useBackLink(ROUTE_PATHS.jobs, 'Jobs');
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
    const isNotFound = isApiRequestError(jobQuery.error) && jobQuery.error.code === 'NOT_FOUND';

    return (
      <ErrorState
        error={jobQuery.error}
        onRetry={isNotFound ? undefined : handleRetry}
        isRetrying={jobQuery.isRefetching}
        action={<Button onClick={handleBack}>Back to {backLink.label}</Button>}
      />
    );
  }

  const details = jobQuery.data;
  const { job, client } = details;
  const isLocked = JOB_LOCKED_STATUSES.includes(job.status);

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
            {job.status === 'completed' && !details.invoice && (
              <CreateInvoiceButton jobId={job.id} linkState={originState} />
            )}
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
    </div>
  );
};
