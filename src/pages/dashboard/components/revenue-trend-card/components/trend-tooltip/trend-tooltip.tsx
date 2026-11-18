import { formatMoney, pluralize } from '@/helpers';

import styles from './styles.module.css';
import type { TrendTooltipPropsType } from './types';
import { getTrendDatum } from './helpers';

/** Month, amount and number of payments of the hovered bar. */
export const TrendTooltip = (props: TrendTooltipPropsType) => {
  const datum = getTrendDatum(props);

  if (!datum) {
    return null;
  }

  return (
    <div className={styles.tooltip}>
      <span className={styles.month}>{datum.longLabel}</span>
      <span className={styles.amount}>{formatMoney(datum.amountCents)}</span>
      <span className={styles.count}>{pluralize(datum.count, 'payment')}</span>
    </div>
  );
};
