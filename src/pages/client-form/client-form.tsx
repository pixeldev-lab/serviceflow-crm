import { ArrowLeftOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { Link, useNavigate, useParams } from 'react-router';

import { useClientQuery } from '@/api';
import { ErrorState, PageHeader } from '@/components';
import { buildPath, ROUTE_PATHS } from '@/navigation/route-paths';

import { ClientFormContent, ClientFormSkeleton } from './components';
import styles from './styles.module.css';

/** `/clients/new` and `/clients/:id/edit`. */
export const ClientFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const clientQuery = useClientQuery(id);
  const isEdit = Boolean(id);
  const backTo = id ? buildPath.clientDetails(id) : ROUTE_PATHS.clients;

  const handleRetry = () => {
    void clientQuery.refetch();
  };

  const handleBackToClients = () => {
    void navigate(ROUTE_PATHS.clients);
  };

  const renderContent = () => {
    if (!isEdit) {
      return <ClientFormContent />;
    }

    if (clientQuery.isPending) {
      return <ClientFormSkeleton />;
    }

    if (clientQuery.isError) {
      return (
        <ErrorState
          error={clientQuery.error}
          onRetry={handleRetry}
          isRetrying={clientQuery.isRefetching}
          action={<Button onClick={handleBackToClients}>Back to clients</Button>}
        />
      );
    }

    // Keyed by client, so switching clients starts from fresh initial values.
    return <ClientFormContent key={clientQuery.data.client.id} details={clientQuery.data} />;
  };

  return (
    <>
      <PageHeader
        eyebrow={
          <Link to={backTo} className={styles.back}>
            <ArrowLeftOutlined aria-hidden="true" />{' '}
            {isEdit ? (clientQuery.data?.client.name ?? 'Client') : 'Clients'}
          </Link>
        }
        title={isEdit ? 'Edit client' : 'New client'}
        description={
          isEdit
            ? 'Update contact details and properties.'
            : 'Add a client with at least one property to start scheduling jobs.'
        }
      />
      {renderContent()}
    </>
  );
};
