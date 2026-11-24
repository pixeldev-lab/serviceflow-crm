import type { CollisionDetection, DragEndEvent } from '@dnd-kit/core';
import { DndContext, pointerWithin } from '@dnd-kit/core';
import { JOB_MOVE_ERROR_MESSAGES } from '@shared/constants';
import { getJobMoveError, getWeekDates } from '@shared/helpers';
import { Typography } from 'antd';
import { useRef } from 'react';

import { CrewTag } from '@/components';
import { pluralize } from '@/helpers';
import { useDragSensors, useFitHeight, useScrollMemory, useToast } from '@/hooks';

import { MIN_GRID_HEIGHT } from '../../constants';
import { formatDayLabel, formatDayNumber, formatWeekday } from '../../helpers';
import { ScheduleCell, ScheduleDragOverlay } from './components';
import { DRAG_INSTRUCTIONS, WEEKEND_START_INDEX } from './constants';
import {
  DRAG_ANNOUNCEMENTS,
  getCellData,
  getDraggedJob,
  getScheduleRows,
  isOverVisibleCells,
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
  const frameRef = useRef<HTMLDivElement>(null);
  const maxHeight = useFitHeight(frameRef, MIN_GRID_HEIGHT);
  useScrollMemory(frameRef);
  const sensors = useDragSensors();
  const dates = getWeekDates(schedule.weekStart);
  const rows = getScheduleRows(schedule);

  const detectCollisions: CollisionDetection = (args) =>
    isOverVisibleCells(frameRef.current, args.pointerCoordinates) ? pointerWithin(args) : [];

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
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
      collisionDetection={detectCollisions}
      accessibility={{
        announcements: DRAG_ANNOUNCEMENTS,
        screenReaderInstructions: { draggable: DRAG_INSTRUCTIONS },
      }}
      onDragEnd={handleDragEnd}
    >
      <div
        ref={frameRef}
        className={`${styles.scroller} ${isFetching ? styles.fetching : ''}`}
        style={{ maxHeight }}
        aria-busy={isFetching}
      >
        <table className={styles.table} aria-label="Jobs by crew and day">
          <colgroup>
            <col className={styles.crewColumn} />
            <col span={dates.length} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className={`${styles.corner} ${styles.rowHeader}`}>
                Crew
              </th>
              {dates.map((date, index) => {
                const isToday = date === today;
                const isWeekend = index >= WEEKEND_START_INDEX;

                return (
                  <th
                    key={date}
                    scope="col"
                    className={`${styles.dayHeader} ${isWeekend ? styles.weekend : ''} ${isToday ? styles.today : ''}`}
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
                {dates.map((date, index) => (
                  <ScheduleCell
                    key={date}
                    row={row}
                    date={date}
                    label={`${row.name ?? 'Unassigned'}, ${formatDayLabel(date)}`}
                    jobs={row.jobs.filter((job) => job.scheduledDate === date)}
                    isToday={date === today}
                    isWeekend={index >= WEEKEND_START_INDEX}
                    isDragDisabled={isFetching}
                    onMoveRequest={onMoveRequest}
                  />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ScheduleDragOverlay />
    </DndContext>
  );
};
