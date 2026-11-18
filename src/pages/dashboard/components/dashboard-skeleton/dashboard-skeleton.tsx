import { Skeleton } from 'antd';

import { KPI_PLACEHOLDERS, PANEL_PLACEHOLDERS } from './constants';
import styles from './styles.module.css';

/** The dashboard's shape while it loads: KPI row and the panels of the grid. */
export const DashboardSkeleton = () => (
  <div className={styles.root} aria-busy="true" aria-label="Loading dashboard">
    <div className={styles.kpis}>
      {KPI_PLACEHOLDERS.map((key) => (
        <div key={key} className={styles.panel}>
          <Skeleton active title={false} paragraph={{ rows: 3, width: ['50%', '70%', '40%'] }} />
        </div>
      ))}
    </div>
    <div className={styles.grid}>
      {PANEL_PLACEHOLDERS.map((panel) => (
        <div key={panel.key} className={styles.panel} data-area={panel.key}>
          <Skeleton active title={{ width: '40%' }} paragraph={{ rows: panel.rows }} />
        </div>
      ))}
    </div>
  </div>
);
