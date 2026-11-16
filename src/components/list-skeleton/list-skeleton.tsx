import { Skeleton } from 'antd';

import { useFormFactor } from '@/hooks';

import { DEFAULT_COLUMNS, DEFAULT_ROWS } from './constants';
import styles from './styles.module.css';
import type { ListSkeletonPropsInterface } from './types';

/** Loading placeholder that mirrors list layouts: table rows on desktop, cards on mobile. */
export const ListSkeleton = (props: ListSkeletonPropsInterface) => {
  const { rows = DEFAULT_ROWS, columns = DEFAULT_COLUMNS } = props;
  const { isMobile } = useFormFactor();
  const rowKeys = Array.from({ length: rows }, (_, index) => `row-${index}`);
  const columnKeys = Array.from({ length: columns }, (_, index) => `column-${index}`);

  return (
    <div className={styles.root} aria-busy="true" aria-label="Loading">
      {isMobile
        ? rowKeys.map((key) => (
            <div key={key} className={styles.card}>
              <Skeleton active title={{ width: '60%' }} paragraph={{ rows: 2 }} />
            </div>
          ))
        : rowKeys.map((key) => (
            <div key={key} className={styles.row}>
              {columnKeys.map((columnKey) => (
                <Skeleton.Input key={columnKey} active size="small" block />
              ))}
            </div>
          ))}
    </div>
  );
};
