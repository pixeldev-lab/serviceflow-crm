import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { DndContext, DragOverlay, pointerWithin } from '@dnd-kit/core';
import { JOB_MOVE_ERROR_MESSAGES } from '@shared/constants';
import { getJobMoveError, getWeekDates } from '@shared/helpers';
import type { JobListItemInterface } from '@shared/types';
import { Typography } from 'antd';
import { useState } from 'react';

import { CrewTag } from '@/components';
import { pluralize } from '@/helpers';
import { useDragSensors, useToast } from '@/hooks';

import { formatDayLabel, formatDayNumber, formatWeekday } from '../../helpers';
import { ScheduleCell, ScheduleJobCardContent } from './components';
import { DRAG_INSTRUCTIONS } from './constants';
import {
  DRAG_ANNOUNCEMENTS,
  getCellData,
  getDraggedJob,
  getNarrowDates,
  getScheduleRows,
} from './helpers';
import styles from './styles.module.css';
import type { ScheduleGridPropsInterface } from './types';

/**
 * Week grid: a row per crew (plus Unassigned), a column per day. Empty space adds a job; a card
 * dragged to another cell moves the job there.
 */
export const ScheduleGrid = (props: ScheduleGridPropsInterface) => {
  const { schedule, today, isFetching, onMove, onMoveRequest } = props;
  const toast = useToast();
  const [draggedJob, setDraggedJob] = useState<JobListItemInterface | null>(null);
  const sensors = useDragSensors();
  const dates = getWeekDates(schedule.weekStart);
  const narrowDates = getNarrowDates(schedule, today);
  const rows = getScheduleRows(schedule);

  const handleDragStart = ({ active }: DragStartEvent) => {
    setDraggedJob(getDraggedJob(active.data.current));
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setDraggedJob(null);
    const job = getDraggedJob(active.data.current);
    const cell = getCellData(over?.data.current);

    if (!job || !cell || (cell.crewId === job.crewId && cell.date === job.scheduledDate)) {
      return;
    }

    const moveError = getJobMoveError(job.status, cell.crewId);

    if (moveError) {
      toast.info(JOB_MOVE_ERROR_MESSAGES[moveError]);

      return;
    }

    onMove({
      job,
      scheduledDate: cell.date,
      crew: schedule.crews.find((crew) => crew.id === cell.crewId) ?? null,
    });
  };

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
      <div
        className={`${styles.scroller} ${isFetching ? styles.fetching : ''}`}
        aria-busy={isFetching}
      >
        <table
          className={styles.table}
          data-narrow-days={narrowDates.length}
          aria-label="Jobs by crew and day"
        >
          <colgroup>
            <col className={styles.crewColumn} />
            {dates.map((date) => (
              <col
                key={date}
                className={narrowDates.includes(date) ? styles.narrowColumn : undefined}
              />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className={`${styles.corner} ${styles.rowHeader}`}>
                Crew
              </th>
              {dates.map((date) => {
                const isToday = date === today;
                const isNarrow = narrowDates.includes(date);

                return (
                  <th
                    key={date}
                    scope="col"
                    className={`${styles.dayHeader} ${isToday ? styles.today : ''} ${isNarrow ? styles.narrowDay : ''}`}
                    aria-label={`${formatDayLabel(date)}${isToday ? ', today' : ''}`}
                  >
                    <span className={styles.weekday}>{formatWeekday(date)}</span>
                    <span className={styles.dayNumber}>{formatDayNumber(date)}</span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key}>
                <th scope="row" className={styles.rowHeader}>
                  <div className={styles.crew}>
                    <CrewTag name={row.name} color={row.color} />
                    <Typography.Text type="secondary" className={styles.rowCount}>
                      {pluralize(row.jobs.length, 'job')}
                    </Typography.Text>
                  </div>
                </th>
                {dates.map((date) => (
                  <ScheduleCell
                    key={date}
                    row={row}
                    date={date}
                    label={`${row.name ?? 'Unassigned'}, ${formatDayLabel(date)}`}
                    jobs={row.jobs.filter((job) => job.scheduledDate === date)}
                    isToday={date === today}
                    draggedJob={draggedJob}
                    isDragDisabled={isFetching}
                    onMoveRequest={onMoveRequest}
                  />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* No drop animation: the card is already in its new cell when the pointer is released. */}
      <DragOverlay dropAnimation={null}>
        {draggedJob && (
          <div className={styles.overlay}>
            <ScheduleJobCardContent job={draggedJob} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
};
