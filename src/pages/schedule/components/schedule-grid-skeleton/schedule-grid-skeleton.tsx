import { Skeleton } from 'antd';
import { useRef } from 'react';

import { useFitHeight } from '@/hooks';

import { MIN_GRID_HEIGHT } from '../../constants';
import { SKELETON_COLUMNS, SKELETON_ROWS } from './constants';
import styles from './styles.module.css';

/** Placeholder of the week grid while the first week loads. */
export const ScheduleGridSkeleton = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const height = useFitHeight(rootRef, MIN_GRID_HEIGHT);

  return (
    <div
      ref={rootRef}
      className={styles.root}
      style={{ height }}
      aria-busy="true"
      aria-label="Loading schedule"
    >
      {Array.from({ length: SKELETON_ROWS * SKELETON_COLUMNS }, (_, index) => (
        <div key={index} className={styles.cell}>
          <Skeleton.Button active block size={index < SKELETON_COLUMNS ? 'small' : 'large'} />
        </div>
      ))}
    </div>
  );
};
