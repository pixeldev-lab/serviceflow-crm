import { Skeleton, Typography } from 'antd';
import { useEffect, useRef } from 'react';

import { LOADING_PLACEHOLDERS, PRELOAD_MARGIN } from './constants';
import styles from './styles.module.css';
import type { InfiniteScrollFooterPropsInterface } from './types';

/** Loads the next batch when the end of a list scrolls into view (mobile lists). */
export const InfiniteScrollFooter = (props: InfiniteScrollFooterPropsInterface) => {
  const { loadedCount, hasMore, isLoading, onLoadMore, endLabel } = props;
  const sentinelRef = useRef<HTMLDivElement>(null);
  const onLoadMoreRef = useRef(onLoadMore);

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    const sentinel = sentinelRef.current;

    if (!sentinel || !hasMore || isLoading) {
      return undefined;
    }

    // A new observer reports the current state right away, so a list that is still too short
    // to fill the screen after a batch keeps loading.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          onLoadMoreRef.current();
        }
      },
      { rootMargin: PRELOAD_MARGIN },
    );

    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, [loadedCount, hasMore, isLoading]);

  return (
    <div className={styles.root}>
      {isLoading &&
        Array.from({ length: LOADING_PLACEHOLDERS }, (_, index) => (
          <div key={index} className={styles.placeholder} aria-hidden="true">
            <Skeleton active title={{ width: '55%' }} paragraph={{ rows: 2 }} />
          </div>
        ))}
      {!hasMore && !isLoading && (
        <Typography.Text type="secondary" className={styles.end}>
          {endLabel}
        </Typography.Text>
      )}
      <div ref={sentinelRef} className={styles.sentinel} aria-hidden="true" />
    </div>
  );
};
