import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import { useDroppable } from '@dnd-kit/core';
import { Button, Skeleton, Typography } from 'antd';
import { useEffect, useId } from 'react';

import { ErrorState, HoverTooltip, InfiniteScrollFooter, JobStatusTag } from '@/components';
import { JOB_STATUS_LABELS } from '@/constants';
import { pluralize } from '@/helpers';

import { CANCELLED_TOGGLE_ID, EMPTY_COLUMN_LABELS } from '../../constants';
import { getDropAction } from '../../helpers';
import type { BoardColumnDataInterface } from '../../types';
import { BoardCard } from '../board-card';
import { COLUMN_SKELETON_CARDS } from './constants';
import styles from './styles.module.css';
import type { BoardColumnPropsInterface } from './types';

/** Jobs of one status: a list that loads more while it scrolls, and a drop target. */
export const BoardColumn = (props: BoardColumnPropsInterface) => {
  const {
    status,
    query,
    draggedJob,
    focusJobIdRef,
    isCollapsed,
    onToggle,
    onScheduleRequest,
    onStatusChange,
  } = props;
  const headingId = useId();
  const data: BoardColumnDataInterface = { status };
  const { setNodeRef, node, isOver } = useDroppable({ id: status, data });
  const label = JOB_STATUS_LABELS[status];
  const jobs = query.data?.pages.flatMap((page) => page.items) ?? [];
  const total = query.data?.pages[0]?.total;
  const isDimmed = query.isPlaceholderData;
  const isCollapsible = Boolean(onToggle);

  // An opened column may start outside the visible part of the board.
  useEffect(() => {
    if (isCollapsible && !isCollapsed) {
      node.current?.scrollIntoView({ block: 'nearest', inline: 'end' });
    }
  }, [isCollapsed, isCollapsible, node]);

  const dropClassName = (() => {
    const action = draggedJob ? getDropAction(draggedJob, status) : 'none';

    if (action === 'none') {
      return '';
    }

    if (action === 'blocked') {
      return `${styles.blocked} ${isOver ? styles.blockedOver : ''}`;
    }

    return `${styles.allowed} ${isOver ? styles.dropTarget : ''}`;
  })();

  const toggleLabel = `${isCollapsed ? 'Show' : 'Hide'} ${label.toLowerCase()} jobs`;

  const renderBody = () => {
    if (query.isPending) {
      return Array.from({ length: COLUMN_SKELETON_CARDS }, (_, index) => (
        <div key={index} className={styles.placeholder} aria-hidden="true">
          <Skeleton active title={{ width: '55%' }} paragraph={{ rows: 2 }} />
        </div>
      ));
    }

    if (!query.data) {
      return (
        <ErrorState
          isCompact
          error={query.error}
          onRetry={() => void query.refetch()}
          isRetrying={query.isRefetching}
        />
      );
    }

    if (jobs.length === 0) {
      return (
        <Typography.Text type="secondary" className={styles.empty}>
          {EMPTY_COLUMN_LABELS[status]}
        </Typography.Text>
      );
    }

    return (
      <>
        <ul className={styles.jobs} aria-labelledby={headingId}>
          {jobs.map((job) => (
            <li key={job.id}>
              <BoardCard
                job={job}
                isDragDisabled={isDimmed}
                focusJobIdRef={focusJobIdRef}
                onScheduleRequest={onScheduleRequest}
                onStatusChange={onStatusChange}
              />
            </li>
          ))}
        </ul>
        {query.isFetchNextPageError ? (
          // No automatic retry: the end of the list is still on screen, so it would never stop.
          <ErrorState
            isCompact
            error={query.error}
            onRetry={() => void query.fetchNextPage()}
            isRetrying={query.isFetchingNextPage}
          />
        ) : (
          <InfiniteScrollFooter
            loadedCount={jobs.length}
            hasMore={query.hasNextPage}
            isLoading={query.isFetchingNextPage}
            onLoadMore={() => void query.fetchNextPage()}
            endLabel={`All ${pluralize(total ?? jobs.length, 'job')} shown`}
          />
        )}
      </>
    );
  };

  return (
    <section
      ref={setNodeRef}
      className={`${styles.column} ${isCollapsed ? styles.collapsed : ''} ${dropClassName}`}
      aria-labelledby={headingId}
      aria-busy={isDimmed || query.isPending}
    >
      <header className={styles.header}>
        <h2 id={headingId} className={styles.heading}>
          <JobStatusTag status={status} />{' '}
          {total !== undefined && (
            <span className={styles.count}>
              {total} <span className="visually-hidden">{total === 1 ? 'job' : 'jobs'}</span>
            </span>
          )}
        </h2>
        {onToggle && (
          <HoverTooltip title={toggleLabel}>
            <Button
              id={CANCELLED_TOGGLE_ID}
              type="text"
              size="small"
              className={styles.toggle}
              icon={isCollapsed ? <LeftOutlined /> : <RightOutlined />}
              aria-label={toggleLabel}
              aria-expanded={!isCollapsed}
              onClick={onToggle}
            />
          </HoverTooltip>
        )}
      </header>
      {!isCollapsed && (
        <div className={`${styles.body} ${isDimmed ? styles.dimmed : ''}`}>{renderBody()}</div>
      )}
    </section>
  );
};
