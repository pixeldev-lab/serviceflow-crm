import { Typography } from 'antd';
import { Link } from 'react-router';

import { InfiniteScrollFooter, InvoiceStatusTag } from '@/components';
import { formatDate, formatMoney, pluralize } from '@/helpers';
import { useOriginState } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import styles from './styles.module.css';
import type { InvoicesCardsPropsInterface } from './types';

export const InvoicesCards = (props: InvoicesCardsPropsInterface) => {
  const { invoices, total, hasMore, isLoadingMore, onLoadMore } = props;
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
            <Link
              to={buildPath.invoiceDetails(invoice.id)}
              state={linkState}
              className={styles.card}
            >
              <div className={styles.header}>
                <div className={styles.title}>
                  <Typography.Text strong ellipsis>
                    {invoice.clientName}
                  </Typography.Text>
                  <Typography.Text type="secondary" className={styles.subtitle} ellipsis>
                    {invoice.number} · Job #{invoice.jobNumber}
                  </Typography.Text>
                </div>
                <InvoiceStatusTag status={invoice.status} />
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
            </Link>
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
