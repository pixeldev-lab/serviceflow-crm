import { EditOutlined, PlusOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';

import { isApiRequestError, useClientQuery } from '@/api';
import { BackLink, ClientAvatar, ClientTypeTag, ErrorState, PageHeader } from '@/components';
import { toTelHref } from '@/helpers';
import { useBackLink, useGettingStarted, useOriginState } from '@/hooks';
import { buildPath, ROUTE_PATHS } from '@/navigation/route-paths';

import {
  ClientContactCard,
  ClientDetailsSkeleton,
  ClientInvoicesCard,
  ClientJobsCard,
  ClientPropertiesCard,
  ClientStats,
} from './components';
import styles from './styles.module.css';

export const ClientDetailsPage = () => {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const clientQuery = useClientQuery(id);
  const backLink = useBackLink(ROUTE_PATHS.clients, 'Clients');
  const originState = useOriginState(clientQuery.data?.client.name ?? 'Client');
  const { completeStep } = useGettingStarted();
  const isLoaded = clientQuery.isSuccess;

  useEffect(() => {
    if (isLoaded) {
      completeStep('review-client');
    }
  }, [completeStep, isLoaded]);

  const handleEdit = () => {
    void navigate(buildPath.clientEdit(id), { state: originState });
  };

  const handleNewJob = () => {
    void navigate(`${ROUTE_PATHS.jobNew}?clientId=${encodeURIComponent(id)}`, {
      state: originState,
    });
  };

  const handleBack = () => {
    void navigate(backLink.path, { state: backLink.state });
  };

  const handleRetry = () => {
    void clientQuery.refetch();
  };

  if (clientQuery.isPending) {
    return <ClientDetailsSkeleton />;
  }

  if (clientQuery.isError) {
    const isNotFound =
      isApiRequestError(clientQuery.error) && clientQuery.error.code === 'NOT_FOUND';

    return (
      <ErrorState
        error={clientQuery.error}
        onRetry={isNotFound ? undefined : handleRetry}
        isRetrying={clientQuery.isRefetching}
        action={<Button onClick={handleBack}>Back to {backLink.label}</Button>}
      />
    );
  }

  const { client, properties, stats, jobs, invoices } = clientQuery.data;

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow={<BackLink link={backLink} />}
        documentTitle={client.name}
        title={
          <span className={styles.title}>
            <ClientAvatar name={client.name} type={client.type} size={44} />
            <span className={styles.name}>{client.name}</span>
            <ClientTypeTag type={client.type} />
          </span>
        }
        description={
          <span className={styles.contacts}>
            {client.type === 'commercial' && (
              <span className={styles.contact}>{client.contactName}</span>
            )}
            <span className={styles.contact}>
              <a href={`mailto:${client.email}`}>{client.email}</a>
            </span>
            <span className={styles.contact}>
              <a href={toTelHref(client.phone)}>{client.phone}</a>
            </span>
          </span>
        }
        extra={
          <>
            <Button icon={<EditOutlined />} onClick={handleEdit}>
              Edit
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleNewJob}>
              New job
            </Button>
          </>
        }
      />
      <ClientStats stats={stats} />
      <div className={styles.columns}>
        <div className={styles.column}>
          <ClientJobsCard
            jobs={jobs}
            linkState={originState}
            properties={properties}
            onNewJob={handleNewJob}
          />
          <ClientInvoicesCard invoices={invoices} linkState={originState} />
        </div>
        <div className={styles.column}>
          <ClientContactCard client={client} />
          <ClientPropertiesCard properties={properties} />
        </div>
      </div>
    </div>
  );
};
