import { Skeleton } from 'antd';

import { SKELETON_COLUMNS, SKELETON_ROWS } from './constants';
import styles from './styles.module.css';

/** Placeholder of the week grid while the first week loads. */
export const ScheduleGridSkeleton = () => {
  return (
    <div className={styles.root} aria-busy="true" aria-label="Loading schedule">
      {Array.from({ length: SKELETON_ROWS * SKELETON_COLUMNS }, (_, index) => (
        <div key={index} className={styles.cell}>
          <Skeleton.Button active block size={index < SKELETON_COLUMNS ? 'small' : 'large'} />
        </div>
      ))}
    </div>
  );
};
