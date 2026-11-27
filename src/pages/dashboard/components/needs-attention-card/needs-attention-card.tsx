import { Link } from 'react-router';

import { EmptyState, SectionCard } from '@/components';

import { buildAttentionItems } from './helpers';
import styles from './styles.module.css';
import type { NeedsAttentionCardPropsInterface } from './types';

/** Work waiting for the office; each row opens the filtered list behind it. */
export const NeedsAttentionCard = (props: NeedsAttentionCardPropsInterface) => {
  const items = buildAttentionItems(props);

  return (
    <SectionCard id="needs-attention" title="Needs attention">
      {items.length === 0 ? (
        <EmptyState
          illustration="checklist"
          isCompact
          title="All caught up"
          description="Overdue invoices, jobs to invoice and jobs without a crew appear here."
        />
      ) : (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.key}>
              <Link to={item.path} className={styles.row}>
                <span className={styles.icon} data-tone={item.tone} aria-hidden="true">
                  {item.icon}
                </span>
                <span className={styles.label}>{item.label}</span>
                {/* Read right after the label; shown on the right. */}
                <span className={styles.count}>{item.count}</span>
                {item.detail && <span className={styles.detail}>{item.detail}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
};
