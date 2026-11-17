import { Card, Skeleton } from 'antd';

import styles from './styles.module.css';

export const JobDetailsSkeleton = () => {
  return (
    <div className={styles.root} aria-busy="true" aria-label="Loading job">
      <Skeleton active title={{ width: 280 }} paragraph={{ rows: 1, width: 200 }} />
      <div className={styles.columns}>
        <Card>
          <Skeleton active paragraph={{ rows: 5 }} />
        </Card>
        <Card>
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
      </div>
    </div>
  );
};
