import { Skeleton, Typography } from 'antd';

import { useInvoicesSummaryQuery } from '@/api';
import { ErrorState } from '@/components';
import { formatMoney, pluralize } from '@/helpers';

import { SUMMARY_CARDS } from './constants';
import { isSameStatuses } from './helpers';
import styles from './styles.module.css';
import type { InvoicesSummaryPropsInterface } from './types';

/** Workspace totals; each card is a toggle that filters the list by its statuses. */
export const InvoicesSummary = (props: InvoicesSummaryPropsInterface) => {
  const { status, onStatusChange } = props;
  const summaryQuery = useInvoicesSummaryQuery();

  const handleRetry = () => {
    void summaryQuery.refetch();
  };

  if (summaryQuery.isError) {
    return (
      <div className={styles.error}>
        <ErrorState
          error={summaryQuery.error}
          onRetry={handleRetry}
          isRetrying={summaryQuery.isRefetching}
          isCompact
        />
      </div>
    );
  }

  return (
    <div className={styles.row} role="group" aria-label="Invoice totals">
      {SUMMARY_CARDS.map((card) => {
        const bucket = summaryQuery.data?.[card.key];
        const isActive = isSameStatuses(status, card.statuses);

        return (
          <button
            key={card.key}
            type="button"
            className={styles.card}
            data-tone={card.tone}
            aria-pressed={isActive}
            onClick={() => onStatusChange(isActive ? [] : card.statuses)}
          >
            <span className={styles.label}>{card.label}</span>
            {bucket ? (
              <>
                <span className={styles.amount}>{formatMoney(bucket.amountCents)}</span>
                <Typography.Text type="secondary" className={styles.count}>
                  {pluralize(bucket.count, 'invoice')}
                </Typography.Text>
              </>
            ) : (
              <Skeleton active title={false} paragraph={{ rows: 2, width: ['70%', '40%'] }} />
            )}
          </button>
        );
      })}
    </div>
  );
};
