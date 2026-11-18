import { Card, Skeleton } from 'antd';

import styles from './styles.module.css';

export const InvoiceDetailsSkeleton = () => {
  return (
    <div className={styles.root} aria-busy="true" aria-label="Loading invoice">
      <Skeleton active title={{ width: 240 }} paragraph={{ rows: 1, width: 200 }} />
      <div className={styles.columns}>
        <Card>
          <Skeleton active paragraph={{ rows: 9 }} />
        </Card>
        <Card>
          <Skeleton active paragraph={{ rows: 4 }} />
        </Card>
      </div>
    </div>
  );
};
