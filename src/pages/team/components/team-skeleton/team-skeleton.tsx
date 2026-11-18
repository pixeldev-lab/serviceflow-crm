import { Skeleton } from 'antd';

import { CREW_PLACEHOLDERS } from './constants';
import styles from './styles.module.css';

/** The team page's shape while it loads: one panel per crew. */
export const TeamSkeleton = () => (
  <div className={styles.root} aria-busy="true" aria-label="Loading team">
    {CREW_PLACEHOLDERS.map((key) => (
      <div key={key} className={styles.panel}>
        <Skeleton active title={{ width: '45%' }} paragraph={{ rows: 2, width: ['70%', '55%'] }} />
        <Skeleton.Node active className={styles.chart} />
        <Skeleton active avatar title={{ width: '50%' }} paragraph={{ rows: 2 }} />
        <Skeleton active avatar title={{ width: '40%' }} paragraph={{ rows: 2 }} />
      </div>
    ))}
  </div>
);
