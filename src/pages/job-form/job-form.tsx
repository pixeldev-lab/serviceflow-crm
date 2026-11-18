import { JOB_LOCKED_STATUSES } from '@shared/constants';
import { Button } from 'antd';
import { useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';

import { useJobQuery } from '@/api';
import { BackLink, EmptyState, ErrorState, FormSkeleton, PageHeader } from '@/components';
import { JOB_STATUS_LABELS } from '@/constants';
import { useBackLink } from '@/hooks';
import { buildPath, ROUTE_PATHS } from '@/navigation/route-paths';

import { JobFormContent } from './components';
import { getPrefill } from './helpers';

/** `/jobs/new` (optionally prefilled from the URL) and `/jobs/:id/edit`. */
export const JobFormPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const jobQuery = useJobQuery(id);
  const isEdit = Boolean(id);
  const prefill = useMemo(() => getPrefill(searchParams), [searchParams]);
  const jobNumber = jobQuery.data?.job.number;
  // Edit is opened from job details, which passes its own origin; new jobs fall back to Jobs.
  const backLink = useBackLink(
    id ? buildPath.jobDetails(id) : ROUTE_PATHS.jobs,
    id ? (jobNumber ? `Job #${jobNumber}` : 'Job') : 'Jobs',
  );

  const handleRetry = () => {
    void jobQuery.refetch();
  };

  const handleBack = () => {
    void navigate(backLink.path, { state: backLink.state });
  };

  const renderContent = () => {
    if (!isEdit) {
      return <JobFormContent prefill={prefill} backLink={backLink} />;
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
          action={<Button onClick={handleBack}>Back to {backLink.label}</Button>}
        />
      );
    }

    const { job } = jobQuery.data;

    if (JOB_LOCKED_STATUSES.includes(job.status)) {
      return (
        <EmptyState
          illustration="checklist"
          title={`This job is ${JOB_STATUS_LABELS[job.status].toLowerCase()}`}
          description="Completed and cancelled jobs cannot be edited."
          action={<Button onClick={handleBack}>Back to {backLink.label}</Button>}
        />
      );
    }

    // Keyed by job, so switching jobs starts from fresh initial values.
    return (
      <JobFormContent key={job.id} details={jobQuery.data} prefill={prefill} backLink={backLink} />
    );
  };

  return (
    <>
      <PageHeader
        eyebrow={<BackLink link={backLink} />}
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
