import { PlusOutlined } from '@ant-design/icons';
import { useDroppable } from '@dnd-kit/core';
import { getJobMoveError } from '@shared/helpers';
import { type MouseEvent, useMemo } from 'react';
import { useNavigate } from 'react-router';

import { useOriginState } from '@/hooks';

import { buildNewJobPath } from '../../../../helpers';
import { getCellId, getDraggedJob, getSlotStartTime } from '../../helpers';
import type { ScheduleCellDataInterface } from '../../types';
import { ScheduleJobCard } from '../schedule-job-card';
import styles from './styles.module.css';
import type { ScheduleCellPropsInterface } from './types';

/** One crew on one day: its jobs, a drop target while a card is dragged, and "add a job" otherwise. */
export const ScheduleCell = (props: ScheduleCellPropsInterface) => {
  const { row, date, label, jobs, isToday, isWeekend, isDragDisabled, onMoveRequest } = props;
  const navigate = useNavigate();
  const originState = useOriginState('Schedule');
  const data: ScheduleCellDataInterface = { crewId: row.crewId, date, label };
  const { setNodeRef, isOver, active } = useDroppable({ id: getCellId(row.crewId, date), data });
  const draggedJob = getDraggedJob(active?.data.current);
  const isSource = draggedJob?.crewId === row.crewId && draggedJob.scheduledDate === date;
  const isBlocked = draggedJob ? Boolean(getJobMoveError(draggedJob.status, row.crewId)) : false;
  const newJobPath = buildNewJobPath({ date, crewId: row.crewId, time: getSlotStartTime(jobs) });

  // Cards and buttons handle their own clicks; clicks from portalled menus are not the cell's.
  const handleClick = (event: MouseEvent<HTMLTableCellElement>) => {
    const target = event.target as HTMLElement;

    if (!draggedJob && event.currentTarget.contains(target) && !target.closest('a, button')) {
      void navigate(newJobPath, { state: originState });
    }
  };

  const dropClassName = (() => {
    if (!draggedJob) {
      return '';
    }

    if (isSource) {
      return styles.dragActive;
    }

    if (isBlocked) {
      return `${styles.dragActive} ${styles.blocked} ${isOver ? styles.blockedOver : ''}`;
    }

    return `${styles.dragActive} ${isOver ? styles.dropTarget : ''}`;
  })();

  // Cells render on every change of a drag; their jobs do not need to.
  const content = useMemo(
    () => (
      <>
        {jobs.length > 0 && (
          <ul className={styles.jobs}>
            {jobs.map((job) => (
              <li key={job.id}>
                <ScheduleJobCard
                  job={job}
                  isDragDisabled={isDragDisabled}
                  onMoveRequest={onMoveRequest}
                />
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          className={styles.add}
          aria-label={`Add job: ${label}`}
          onClick={() => void navigate(newJobPath, { state: originState })}
        >
          <PlusOutlined aria-hidden="true" />
        </button>
      </>
    ),
    [jobs, isDragDisabled, label, newJobPath, originState, navigate, onMoveRequest],
  );

  return (
    <td
      ref={setNodeRef}
      className={`${styles.cell} ${isWeekend ? styles.weekendCell : ''} ${isToday ? styles.todayCell : ''} ${dropClassName}`}
      onClick={handleClick}
    >
      {content}
    </td>
  );
};
