import { Card, Skeleton } from 'antd';

import styles from './styles.module.css';

export const ClientFormSkeleton = () => {
  return (
    <div className={styles.root} aria-busy="true" aria-label="Loading client">
      <Card>
        <Skeleton active paragraph={{ rows: 6 }} />
      </Card>
      <Card>
        <Skeleton active paragraph={{ rows: 4 }} />
      </Card>
    </div>
  );
};
