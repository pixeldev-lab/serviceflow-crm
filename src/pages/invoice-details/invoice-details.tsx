import { Button } from 'antd';
import { useNavigate, useParams } from 'react-router';

import { isApiRequestError, useInvoiceQuery } from '@/api';
import { BackLink, ErrorState, InvoiceStatusTag, PageHeader } from '@/components';
import { formatDate, formatMoney } from '@/helpers';
import { useBackLink, useOriginState } from '@/hooks';
import { ROUTE_PATHS } from '@/navigation/route-paths';

import {
  DeleteDraftButton,
  InvoiceActions,
  InvoiceDetailsSkeleton,
  InvoiceDocument,
  InvoiceStatusCard,
  UndoPaymentButton,
} from './components';
import styles from './styles.module.css';

export const InvoiceDetailsPage = () => {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const invoiceQuery = useInvoiceQuery(id);
  const backLink = useBackLink(ROUTE_PATHS.invoices, 'Invoices');
  const linkState = useOriginState(invoiceQuery.data?.invoice.number ?? 'Invoice');

  const handleRetry = () => {
    void invoiceQuery.refetch();
  };

  const handleBack = () => {
    void navigate(backLink.path, { state: backLink.state });
  };

  if (invoiceQuery.isPending) {
    return <InvoiceDetailsSkeleton />;
  }

  if (invoiceQuery.isError) {
    const isNotFound =
      isApiRequestError(invoiceQuery.error) && invoiceQuery.error.code === 'NOT_FOUND';

    return (
      <ErrorState
        error={invoiceQuery.error}
        onRetry={isNotFound ? undefined : handleRetry}
        isRetrying={invoiceQuery.isRefetching}
        action={<Button onClick={handleBack}>Back to {backLink.label}</Button>}
      />
    );
  }

  const details = invoiceQuery.data;
  const { invoice, client } = details;
  // The Payment card's footer: Delete draft for a draft, Undo payment once paid.
  const cardAction =
    (invoice.status === 'draft' && <DeleteDraftButton details={details} backLink={backLink} />) ||
    (invoice.status === 'paid' && <UndoPaymentButton invoice={invoice} />);

  return (
    <div className={styles.page}>
      <div className={styles.screenOnly}>
        <PageHeader
          eyebrow={<BackLink link={backLink} />}
          documentTitle={invoice.number}
          title={
            <span className={styles.title}>
              <span>{invoice.number}</span>
              <InvoiceStatusTag status={invoice.status} />
            </span>
          }
          description={
            <span className={styles.subtitle}>
              <span>{client.name}</span>
              <span>{formatMoney(invoice.totalCents)}</span>
              <span>
                {invoice.paidAt
                  ? `Paid ${formatDate(invoice.paidAt)}`
                  : `Due ${formatDate(invoice.dueDate)}`}
              </span>
            </span>
          }
          extra={<InvoiceActions details={details} />}
        />
      </div>
      {/* Document first on every screen; the payment card sits beside it on desktop. */}
      <div className={styles.columns}>
        <InvoiceDocument details={details} linkState={linkState} />
        <div className={styles.screenOnly}>
          <InvoiceStatusCard details={details} linkState={linkState} footer={cardAction} />
        </div>
      </div>
    </div>
  );
};
