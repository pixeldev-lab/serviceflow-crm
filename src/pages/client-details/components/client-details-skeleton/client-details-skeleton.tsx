import { Card, Skeleton } from 'antd';

import styles from './styles.module.css';

export const ClientDetailsSkeleton = () => {
  return (
    <div className={styles.root} aria-busy="true" aria-label="Loading client">
      <Skeleton active avatar={{ size: 56 }} title={{ width: 240 }} paragraph={{ rows: 1 }} />
      <div className={styles.stats}>
        {['ltv', 'outstanding', 'jobs', 'next'].map((key) => (
          <Card key={key}>
            <Skeleton active title={false} paragraph={{ rows: 2 }} />
          </Card>
        ))}
      </div>
      <div className={styles.columns}>
        <Card>
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
        <Card>
          <Skeleton active paragraph={{ rows: 4 }} />
        </Card>
      </div>
    </div>
  );
};
