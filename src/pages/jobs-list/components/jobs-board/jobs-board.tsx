import type { DragEndEvent } from '@dnd-kit/core';
import { JOB_STATUSES } from '@shared/constants';
import type { JobListItemInterface, JobStatusType } from '@shared/types';
import { useCallback, useRef } from 'react';

import { useChangeJobStatusMutation, useJobsBoardQuery } from '@/api';
import { ErrorState, ScheduleJobModal } from '@/components';
import { JOB_STATUS_LABELS } from '@/constants';
import {
  useConfirmCompletion,
  useConfirmEarlyStart,
  useFitHeight,
  useScheduleJob,
  useToast,
} from '@/hooks';

import { MIN_BOARD_HEIGHT } from '../../constants';
import { isBoardEmpty } from '../../helpers';
import { JobsBoardSkeleton } from '../jobs-board-skeleton';
import { BoardColumn, BoardDndContext, BoardDragOverlay } from './components';
import { FOCUS_REQUEST_MS } from './constants';
import {
  getCardLinkId,
  getBlockedMessage,
  getColumnStatus,
  getDraggedJob,
  getDropAction,
} from './helpers';
import styles from './styles.module.css';
import type { JobsBoardPropsInterface } from './types';

/**
 * Jobs in a column per status. A card dropped on another column changes the status; the status
 * button on the card does the same without a pointer.
 */
export const JobsBoard = (props: JobsBoardPropsInterface) => {
  const { filters, emptyState } = props;
  const toast = useToast();
  const confirmCompletion = useConfirmCompletion();
  const confirmEarlyStart = useConfirmEarlyStart();
  const columns = useJobsBoardQuery(filters);
  const { mutateAsync: changeStatus } = useChangeJobStatusMutation();
  const scheduleJob = useScheduleJob();
  // A card moved with its status button takes the focus along to its new column.
  const focusJobIdRef = useRef<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const height = useFitHeight(rootRef, MIN_BOARD_HEIGHT);
  const queries = Object.values(columns);

  const saveStatus = (job: JobListItemInterface, status: JobStatusType) => {
    changeStatus({ jobId: job.id, status }).then(() => {
      toast.success(`Job #${job.number} marked as ${JOB_STATUS_LABELS[status].toLowerCase()}.`);
    }, toast.error);
  };

  // Stable, so cards that did not change keep their content.
  const requestFocus = useCallback((job: JobListItemInterface) => {
    focusJobIdRef.current = job.id;
    // A card that does not appear (its column failed to load) must not take the focus later.
    setTimeout(() => {
      if (focusJobIdRef.current === job.id) {
        focusJobIdRef.current = null;
      }
    }, FOCUS_REQUEST_MS);
  }, []);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    const job = getDraggedJob(active.data.current);
    const status = getColumnStatus(over?.data.current);

    if (!job || !status) {
      return;
    }

    switch (getDropAction(job, status)) {
      case 'blocked':
        toast.info(getBlockedMessage(job.status));
        break;
      case 'choose_crew':
        scheduleJob.requestSchedule(job);
        break;
      case 'confirm_completion':
        void confirmCompletion({ jobNumber: job.number }).then((isConfirmed) => {
          if (isConfirmed) {
            saveStatus(job, status);
          }
        });
        break;
      case 'confirm_start':
        void confirmEarlyStart({
          jobNumber: job.number,
          scheduledDate: job.scheduledDate,
        }).then((isConfirmed) => {
          if (isConfirmed) {
            saveStatus(job, status);
          }
        });
        break;
      case 'change':
        saveStatus(job, status);
        break;
      case 'none':
        break;
    }
  };

  const content = (() => {
    if (queries.every((query) => query.isPending)) {
      return <JobsBoardSkeleton />;
    }

    // Columns that failed on their own show the error in place.
    if (queries.every((query) => query.isError && !query.data)) {
      return (
        <ErrorState
          error={columns.new.error}
          onRetry={() => queries.forEach((query) => void query.refetch())}
          isRetrying={queries.some((query) => query.isRefetching)}
        />
      );
    }

    if (isBoardEmpty(columns)) {
      return emptyState;
    }

    return (
      <div className={styles.columns} style={{ height }}>
        {JOB_STATUSES.map((status) => (
          <BoardColumn
            key={status}
            status={status}
            query={columns[status]}
            focusJobIdRef={focusJobIdRef}
            onScheduleRequest={scheduleJob.requestSchedule}
            onStatusChange={requestFocus}
          />
        ))}
      </div>
    );
  })();

  return (
    <BoardDndContext onDragEnd={handleDragEnd}>
      <div ref={rootRef} className={styles.root}>
        {content}
      </div>
      <BoardDragOverlay />
      <ScheduleJobModal
        scheduleJob={scheduleJob}
        getFocusTargetId={getCardLinkId}
        onScheduled={requestFocus}
      />
    </BoardDndContext>
  );
};
