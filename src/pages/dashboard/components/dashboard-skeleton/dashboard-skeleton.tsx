import { Skeleton } from 'antd';

import {
  ATTENTION_ROWS,
  KPI_PLACEHOLDERS,
  OPERATIONS_PLACEHOLDERS,
  PANEL_PLACEHOLDERS,
} from './constants';
import styles from './styles.module.css';

/** The dashboard's shape while it loads: KPI row and the panels of the grid. */
export const DashboardSkeleton = () => (
  <div className={styles.root} aria-busy="true" aria-label="Loading dashboard">
    <div className={styles.kpis}>
      {KPI_PLACEHOLDERS.map((key) => (
        <div key={key} className={styles.panel}>
          <Skeleton active title={false} paragraph={{ rows: 2, width: ['50%', '70%'] }} />
        </div>
      ))}
    </div>
    <div className={styles.grid}>
      <div className={styles.panel} data-area="attention">
        <Skeleton active title={{ width: '40%' }} paragraph={{ rows: ATTENTION_ROWS }} />
      </div>
      <div className={styles.operations}>
        {OPERATIONS_PLACEHOLDERS.map((key) => (
          <div key={key} className={styles.panel}>
            <Skeleton active title={{ width: '40%' }} paragraph={{ rows: 5 }} />
          </div>
        ))}
      </div>
      {PANEL_PLACEHOLDERS.map((panel) => (
        <div key={panel.key} className={styles.panel} data-area={panel.key}>
          <Skeleton active title={{ width: '40%' }} paragraph={{ rows: panel.rows }} />
        </div>
      ))}
    </div>
  </div>
);
