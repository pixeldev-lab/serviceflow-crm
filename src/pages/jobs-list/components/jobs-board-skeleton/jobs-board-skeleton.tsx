import { Skeleton } from 'antd';
import { useRef } from 'react';

import { useFitHeight } from '@/hooks';

import { MIN_BOARD_HEIGHT } from '../../constants';
import { SKELETON_CARDS, SKELETON_COLUMNS } from './constants';
import styles from './styles.module.css';

/** Placeholder of the board while its code and first jobs load. */
export const JobsBoardSkeleton = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const height = useFitHeight(rootRef, MIN_BOARD_HEIGHT);

  return (
    <div
      ref={rootRef}
      className={styles.root}
      style={{ height }}
      aria-busy="true"
      aria-label="Loading board"
    >
      {Array.from({ length: SKELETON_COLUMNS }, (_, column) => (
        <div key={column} className={styles.column}>
          <Skeleton.Button active size="small" />
          {Array.from({ length: SKELETON_CARDS }, (_item, card) => (
            <div key={card} className={styles.card}>
              <Skeleton active title={{ width: '55%' }} paragraph={{ rows: 2 }} />
            </div>
          ))}
        </div>
      ))}
      <div className={styles.strip} />
    </div>
  );
};
