import type { ClientInvoiceSummaryInterface } from '@shared/types';
import { Card } from 'antd';

import { EmptyState, InvoiceStatusTag } from '@/components';
import { formatDate, formatMoney } from '@/helpers';
import { buildPath } from '@/navigation/route-paths';

import { HistoryRow } from '../history-row';
import styles from './styles.module.css';
import type { ClientInvoicesCardPropsInterface } from './types';

const getSecondary = (invoice: ClientInvoiceSummaryInterface): string => {
  if (invoice.paidAt) {
    return `Paid ${formatDate(invoice.paidAt)}`;
  }

  return invoice.status === 'draft'
    ? `Created ${formatDate(invoice.issueDate)}`
    : `Due ${formatDate(invoice.dueDate)}`;
};

export const ClientInvoicesCard = (props: ClientInvoicesCardPropsInterface) => {
  const { invoices, linkState } = props;

  return (
    <Card title="Invoices">
      {invoices.length === 0 ? (
        <EmptyState
          illustration="invoices"
          title="No invoices yet"
          description="Invoices appear here once completed jobs are billed."
          isCompact
        />
      ) : (
        <ul className={styles.list}>
          {invoices.map((invoice) => (
            <HistoryRow
              key={invoice.id}
              to={buildPath.invoiceDetails(invoice.id)}
              state={linkState}
              title={invoice.number}
              secondary={getSecondary(invoice)}
              status={<InvoiceStatusTag status={invoice.status} />}
              amount={formatMoney(invoice.totalCents)}
            />
          ))}
        </ul>
      )}
    </Card>
  );
};
