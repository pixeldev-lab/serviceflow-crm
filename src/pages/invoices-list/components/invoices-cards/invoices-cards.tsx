import { Typography } from 'antd';
import { Link } from 'react-router';

import { InfiniteScrollFooter } from '@/components';
import { formatDate, formatMoney, pluralize } from '@/helpers';
import { useOriginState } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import { InvoiceStatusControl } from '../invoice-status-control';
import styles from './styles.module.css';
import type { InvoicesCardsPropsInterface } from './types';

export const InvoicesCards = (props: InvoicesCardsPropsInterface) => {
  const { invoices, total, hasMore, isLoadingMore, onLoadMore, onPayRequest } = props;
  const linkState = useOriginState('Invoices');
  const countLabel = pluralize(total, 'invoice');

  return (
    <div className={styles.root}>
      <Typography.Text type="secondary" className={styles.count}>
        {countLabel}
      </Typography.Text>
      <ul className={styles.list}>
        {invoices.map((invoice) => (
          <li key={invoice.id}>
            <div className={styles.card}>
              <div className={styles.header}>
                <div className={styles.title}>
                  {/* The link stretches over the whole card; the status control sits above it. */}
                  <Link
                    to={buildPath.invoiceDetails(invoice.id)}
                    state={linkState}
                    className={styles.titleLink}
                    // The client's name alone would not say which invoice opens.
                    aria-label={`${invoice.number}, ${invoice.clientName}`}
                  >
                    {invoice.clientName}
                  </Link>
                  <Typography.Text type="secondary" className={styles.subtitle} ellipsis>
                    {invoice.number} · Job #{invoice.jobNumber}
                  </Typography.Text>
                </div>
                <span className={styles.status}>
                  <InvoiceStatusControl invoice={invoice} onPayRequest={onPayRequest} />
                </span>
              </div>
              <div className={styles.meta}>
                <Typography.Text
                  type={invoice.status === 'overdue' ? 'danger' : 'secondary'}
                  className={styles.nowrap}
                >
                  {invoice.status === 'paid' && invoice.paidAt
                    ? `Paid ${formatDate(invoice.paidAt.slice(0, 10))}`
                    : `Due ${formatDate(invoice.dueDate)}`}
                </Typography.Text>
                <strong className={styles.total}>{formatMoney(invoice.totalCents)}</strong>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <InfiniteScrollFooter
        loadedCount={invoices.length}
        hasMore={hasMore}
        isLoading={isLoadingMore}
        onLoadMore={onLoadMore}
        endLabel={`All ${countLabel} shown`}
      />
    </div>
  );
};
