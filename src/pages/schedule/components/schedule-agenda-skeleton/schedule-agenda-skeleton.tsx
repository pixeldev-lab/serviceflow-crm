import { Skeleton } from 'antd';

import { SKELETON_CARDS } from './constants';
import styles from './styles.module.css';

/** Placeholder of the day agenda (mobile and tablet): cards in the agenda's own grid. */
export const ScheduleAgendaSkeleton = () => {
  return (
    <div className={styles.root} aria-busy="true" aria-label="Loading schedule">
      {Array.from({ length: SKELETON_CARDS }, (_, index) => (
        <div key={index} className={styles.card}>
          <Skeleton active title={{ width: '60%' }} paragraph={{ rows: 2 }} />
        </div>
      ))}
    </div>
  );
};
