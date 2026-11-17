import { ArrowLeftOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { Link, useNavigate, useParams } from 'react-router';

import { isApiRequestError, useClientQuery } from '@/api';
import { ClientAvatar, ClientTypeTag, ErrorState, PageHeader } from '@/components';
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

  const handleEdit = () => {
    void navigate(buildPath.clientEdit(id));
  };

  const handleNewJob = () => {
    void navigate(`${ROUTE_PATHS.jobNew}?clientId=${encodeURIComponent(id)}`);
  };

  const handleRetry = () => {
    void clientQuery.refetch();
  };

  const backLink = (
    <Link to={ROUTE_PATHS.clients} className={styles.back}>
      <ArrowLeftOutlined aria-hidden="true" /> Clients
    </Link>
  );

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
        action={<Button onClick={() => void navigate(ROUTE_PATHS.clients)}>Back to clients</Button>}
      />
    );
  }

  const { client, properties, stats, jobs, invoices } = clientQuery.data;

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow={backLink}
        title={
          <span className={styles.title}>
            <ClientAvatar name={client.name} type={client.type} size={44} />
            <span className={styles.name}>{client.name}</span>
            <ClientTypeTag type={client.type} />
          </span>
        }
        description={
          <span className={styles.contacts}>
            {[client.type === 'commercial' ? client.contactName : null, client.email, client.phone]
              .filter(Boolean)
              .map((item) => (
                <span key={item} className={styles.contact}>
                  {item}
                </span>
              ))}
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
          <ClientJobsCard jobs={jobs} properties={properties} onNewJob={handleNewJob} />
          <ClientInvoicesCard invoices={invoices} />
        </div>
        <div className={styles.column}>
          <ClientContactCard client={client} />
          <ClientPropertiesCard properties={properties} />
        </div>
      </div>
    </div>
  );
};
