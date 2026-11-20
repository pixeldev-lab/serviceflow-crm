import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import { Link } from 'react-router';

import { HoverTooltip } from '@/components';
import { buildKpiCards } from './helpers';
import styles from './styles.module.css';
import type { KpiCardsPropsInterface } from './types';

/** Four headline numbers; each card opens the list behind it. */
export const KpiCards = (props: KpiCardsPropsInterface) => {
  const { dashboard } = props;
  const cards = buildKpiCards(dashboard);

  return (
    <ul className={styles.row} aria-label="Key metrics">
      {cards.map((card) => (
        <li key={card.key} className={styles.item}>
          <Link to={card.path} className={styles.card} data-tone={card.tone}>
            <span className={styles.label}>{card.label}</span>
            <span className={styles.value}>{card.value}</span>
            <span className={styles.footer}>
              {card.change && (
                <HoverTooltip title={card.change.description}>
                  <span
                    className={styles.change}
                    data-trend={card.change.percent >= 0 ? 'up' : 'down'}
                  >
                    {card.change.percent >= 0 ? (
                      <ArrowUpOutlined aria-label="Up" />
                    ) : (
                      <ArrowDownOutlined aria-label="Down" />
                    )}
                    {Math.abs(card.change.percent)}% {card.change.label}
                  </span>
                </HoverTooltip>
              )}
              <span className={styles.note}>{card.note}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
};
