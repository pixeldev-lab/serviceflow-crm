import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { JOB_STATUSES } from '@shared/constants';
import type { JobListItemInterface, JobStatusType } from '@shared/types';
import { App } from 'antd';
import { useRef, useState } from 'react';

import { useChangeJobStatusMutation, useJobsBoardQuery } from '@/api';
import { ErrorState, JobStatusTag, MoveJobModal } from '@/components';
import { JOB_STATUS_LABELS } from '@/constants';
import { useFitHeight, useRequestJobMove, useToast } from '@/hooks';

import { MIN_BOARD_HEIGHT } from '../../constants';
import { JobsBoardSkeleton } from '../jobs-board-skeleton';
import { BoardCardContent, BoardColumn } from './components';
import {
  CANCELLED_TOGGLE_ID,
  DRAG_INSTRUCTIONS,
  MOUSE_DRAG_DISTANCE,
  TOUCH_DRAG_DELAY_MS,
  TOUCH_DRAG_TOLERANCE,
} from './constants';
import {
  DRAG_ANNOUNCEMENTS,
  focusElement,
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
  const { filters, team, emptyState } = props;
  const toast = useToast();
  const { modal } = App.useApp();
  const columns = useJobsBoardQuery(filters);
  const { mutateAsync: changeStatus } = useChangeJobStatusMutation();
  const requestMove = useRequestJobMove();
  const [draggedJob, setDraggedJob] = useState<JobListItemInterface | null>(null);
  // The new job whose crew and day are being chosen.
  const [schedulingJob, setSchedulingJob] = useState<JobListItemInterface | null>(null);
  const [isCancelledShown, setIsCancelledShown] = useState(false);
  // A card moved with its status button takes the focus along to its new column.
  const focusJobIdRef = useRef<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const height = useFitHeight(rootRef, MIN_BOARD_HEIGHT);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: MOUSE_DRAG_DISTANCE } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: TOUCH_DRAG_DELAY_MS, tolerance: TOUCH_DRAG_TOLERANCE },
    }),
  );
  const queries = Object.values(columns);

  const saveStatus = (job: JobListItemInterface, status: JobStatusType) => {
    changeStatus({ jobId: job.id, status }).then(() => {
      toast.success(`Job #${job.number} marked as ${JOB_STATUS_LABELS[status].toLowerCase()}.`);
    }, toast.error);
  };

  const handleDragStart = ({ active }: DragStartEvent) => {
    setDraggedJob(getDraggedJob(active.data.current));
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setDraggedJob(null);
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
        setSchedulingJob(job);
        break;
      case 'confirm':
        void modal.confirm({
          title: `Complete job #${job.number}?`,
          content: 'Completed jobs cannot be edited or reopened.',
          okText: 'Complete job',
          // Not "Cancel": on this board that is also a status.
          cancelText: 'Keep in progress',
          onOk: () => saveStatus(job, status),
        });
        break;
      case 'change':
        saveStatus(job, status);
        break;
      case 'none':
        break;
    }
  };

  const handleStatusChange = (job: JobListItemInterface, status: JobStatusType) => {
    if (status === 'cancelled' && !isCancelledShown) {
      // The card goes into the closed strip; its button takes the focus instead.
      focusElement(CANCELLED_TOGGLE_ID);
    } else {
      focusJobIdRef.current = job.id;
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

    if (queries.every((query) => query.data?.pages[0]?.total === 0)) {
      return emptyState;
    }

    return (
      <div className={styles.columns} style={{ height }}>
        {JOB_STATUSES.map((status) => (
          <BoardColumn
            key={status}
            status={status}
            query={columns[status]}
            draggedJob={draggedJob}
            focusJobIdRef={focusJobIdRef}
            isCollapsed={status === 'cancelled' && !isCancelledShown}
            onToggle={
              status === 'cancelled' ? () => setIsCancelledShown(!isCancelledShown) : undefined
            }
            onScheduleRequest={setSchedulingJob}
            onStatusChange={handleStatusChange}
          />
        ))}
      </div>
    );
  })();

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      accessibility={{
        announcements: DRAG_ANNOUNCEMENTS,
        screenReaderInstructions: { draggable: DRAG_INSTRUCTIONS },
      }}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDraggedJob(null)}
    >
      <div ref={rootRef}>{content}</div>
      {/* No drop animation: the card is already in its new column when the pointer is released. */}
      <DragOverlay dropAnimation={null}>
        {draggedJob && (
          <div className={styles.overlay}>
            <BoardCardContent
              job={draggedJob}
              title={draggedJob.title}
              status={<JobStatusTag status={draggedJob.status} hasMenu />}
            />
          </div>
        )}
      </DragOverlay>
      {schedulingJob && (
        <MoveJobModal
          job={schedulingJob}
          crews={team?.crews ?? []}
          isScheduling
          onMove={async (variables) => {
            const isStarted = await requestMove(variables, true);

            if (isStarted) {
              focusJobIdRef.current = variables.job.id;
            }

            return isStarted;
          }}
          onClose={() => {
            setSchedulingJob(null);
            focusElement(getCardLinkId(schedulingJob.id));
          }}
        />
      )}
    </DndContext>
  );
};
