import { Button } from 'antd';
import { useNavigate, useParams } from 'react-router';

import { useClientQuery } from '@/api';
import { BackLink, ErrorState, FormSkeleton, PageHeader } from '@/components';
import { useBackLink } from '@/hooks';
import { buildPath, ROUTE_PATHS } from '@/navigation/route-paths';

import { ClientFormContent } from './components';

/** `/clients/new` and `/clients/:id/edit`. */
export const ClientFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const clientQuery = useClientQuery(id);
  const isEdit = Boolean(id);
  // Edit is opened from client details, which passes its own origin.
  const backLink = useBackLink(
    id ? buildPath.clientDetails(id) : ROUTE_PATHS.clients,
    id ? (clientQuery.data?.client.name ?? 'Client') : 'Clients',
  );

  const handleRetry = () => {
    void clientQuery.refetch();
  };

  const handleBack = () => {
    void navigate(backLink.path, { state: backLink.state });
  };

  const renderContent = () => {
    if (!isEdit) {
      return <ClientFormContent backLink={backLink} />;
    }

    if (clientQuery.isPending) {
      return <FormSkeleton />;
    }

    if (clientQuery.isError) {
      return (
        <ErrorState
          error={clientQuery.error}
          onRetry={handleRetry}
          isRetrying={clientQuery.isRefetching}
          action={<Button onClick={handleBack}>Back to {backLink.label}</Button>}
        />
      );
    }

    // Keyed by client, so switching clients starts from fresh initial values.
    return (
      <ClientFormContent
        key={clientQuery.data.client.id}
        details={clientQuery.data}
        backLink={backLink}
      />
    );
  };

  return (
    <>
      <PageHeader
        eyebrow={<BackLink link={backLink} />}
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
