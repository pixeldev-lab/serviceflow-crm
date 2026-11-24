import { getTodayUtc } from '@shared/helpers';
import { Skeleton } from 'antd';

import { useInvoicesSummaryQuery } from '@/api';
import { ErrorState } from '@/components';
import { formatMoney, pluralize } from '@/helpers';

import { toStatusPatch } from '../../helpers';
import { SUMMARY_CARDS } from './constants';
import { getCardFilter, isCardActive } from './helpers';
import styles from './styles.module.css';
import type { InvoicesSummaryPropsInterface } from './types';

/** Workspace totals; each card is a toggle that shows the invoices it counts. */
export const InvoicesSummary = (props: InvoicesSummaryPropsInterface) => {
  const { params, onFilter } = props;
  const summaryQuery = useInvoicesSummaryQuery();
  const today = getTodayUtc();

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
        const isActive = isCardActive(card, params, today);

        return (
          <button
            key={card.key}
            type="button"
            className={styles.card}
            data-tone={card.tone}
            aria-pressed={isActive}
            onClick={() => onFilter(isActive ? toStatusPatch([]) : getCardFilter(card, today))}
          >
            <span className={styles.content}>
              <span className={styles.label}>{card.label}</span>
              <span className={styles.amount}>
                {bucket ? (
                  formatMoney(bucket.amountCents)
                ) : (
                  <Skeleton active title={false} paragraph={{ rows: 1, width: '70%' }} />
                )}
              </span>
              <span className={styles.count}>
                {bucket ? (
                  pluralize(bucket.count, 'invoice')
                ) : (
                  <Skeleton active title={false} paragraph={{ rows: 1, width: 64 }} />
                )}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
};
