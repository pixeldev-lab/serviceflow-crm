import { ArrowLeftOutlined } from '@ant-design/icons';
import { JOB_LOCKED_STATUSES } from '@shared/constants';
import { Button } from 'antd';
import { useMemo } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';

import { useJobQuery } from '@/api';
import { EmptyState, ErrorState, FormSkeleton, PageHeader } from '@/components';
import { JOB_STATUS_LABELS } from '@/constants';
import { buildPath, ROUTE_PATHS } from '@/navigation/route-paths';

import { JobFormContent } from './components';
import { getPrefill } from './helpers';
import styles from './styles.module.css';

/** `/jobs/new` (optionally prefilled from the URL) and `/jobs/:id/edit`. */
export const JobFormPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const jobQuery = useJobQuery(id);
  const isEdit = Boolean(id);
  const prefill = useMemo(() => getPrefill(searchParams), [searchParams]);
  const backTo = id ? buildPath.jobDetails(id) : ROUTE_PATHS.jobs;

  const handleRetry = () => {
    void jobQuery.refetch();
  };

  const handleBack = () => {
    void navigate(backTo);
  };

  const renderContent = () => {
    if (!isEdit) {
      return <JobFormContent prefill={prefill} />;
    }

    if (jobQuery.isPending) {
      return <FormSkeleton />;
    }

    if (jobQuery.isError) {
      return (
        <ErrorState
          error={jobQuery.error}
          onRetry={handleRetry}
          isRetrying={jobQuery.isRefetching}
          action={<Button onClick={() => void navigate(ROUTE_PATHS.jobs)}>Back to jobs</Button>}
        />
      );
    }

    const { job } = jobQuery.data;

    if (JOB_LOCKED_STATUSES.includes(job.status)) {
      return (
        <EmptyState
          title={`This job is ${JOB_STATUS_LABELS[job.status].toLowerCase()}`}
          description="Completed and cancelled jobs cannot be edited."
          action={<Button onClick={handleBack}>Back to job</Button>}
        />
      );
    }

    // Keyed by job, so switching jobs starts from fresh initial values.
    return <JobFormContent key={job.id} details={jobQuery.data} prefill={prefill} />;
  };

  return (
    <>
      <PageHeader
        eyebrow={
          <Link to={backTo} className={styles.back}>
            <ArrowLeftOutlined aria-hidden="true" />{' '}
            {isEdit ? `Job #${jobQuery.data?.job.number ?? ''}` : 'Jobs'}
          </Link>
        }
        title={isEdit ? 'Edit job' : 'New job'}
        description={
          isEdit
            ? 'Update the client, services, schedule and crew.'
            : 'Pick a client and services, then schedule the work.'
        }
      />
      {renderContent()}
    </>
  );
};
