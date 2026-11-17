import { Card, Skeleton } from 'antd';

import styles from './styles.module.css';

/** Loading placeholder for edit forms (two cards of fields). */
export const FormSkeleton = () => {
  return (
    <div className={styles.root} aria-busy="true" aria-label="Loading">
      <Card>
        <Skeleton active paragraph={{ rows: 6 }} />
      </Card>
      <Card>
        <Skeleton active paragraph={{ rows: 4 }} />
      </Card>
    </div>
  );
};
