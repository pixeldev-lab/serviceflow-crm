import { useDraggable } from '@dnd-kit/core';
import { JOB_LOCKED_STATUSES } from '@shared/constants';
import { useMemo } from 'react';
import { Link } from 'react-router';

import { useOriginState } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import { getScheduleCardId } from '../../../../helpers';
import { JobActionsMenu } from '../../../job-actions-menu';
import type { DraggedJobDataInterface } from '../../types';
import { ScheduleJobCardContent } from '../schedule-job-card-content';
import styles from './styles.module.css';
import type { ScheduleJobCardPropsInterface } from './types';

/**
 * A job inside a grid cell: the card opens the job, dragging it moves the job to another cell,
 * and "⋯" offers the same move without a pointer.
 */
export const ScheduleJobCard = (props: ScheduleJobCardPropsInterface) => {
  const { job, isDragDisabled, onMoveRequest } = props;
  const originState = useOriginState('Schedule');
  const isLocked = JOB_LOCKED_STATUSES.includes(job.status);
  const data: DraggedJobDataInterface = { job };
  const { setNodeRef, listeners, isDragging } = useDraggable({
    id: job.id,
    data,
    disabled: isLocked || isDragDisabled,
  });

  // Cards render on every change of any drag; a whole week of links and menus would make it
  // stutter, so only the frame does.
  const content = useMemo(
    () => (
      <>
        {/* Only mouse and touch start a drag (keyboard users have "Move to…"), so the link keeps
            its role and Enter still opens the job. */}
        <Link
          {...listeners}
          id={getScheduleCardId(job.id)}
          to={buildPath.jobDetails(job.id)}
          state={originState}
          draggable={false}
          className={styles.link}
          title={`#${job.number} ${job.title} · ${job.clientName}`}
        >
          <ScheduleJobCardContent job={job} />
        </Link>
        <JobActionsMenu job={job} onMoveRequest={onMoveRequest} isCompact className={styles.menu} />
      </>
    ),
    [job, listeners, originState, onMoveRequest],
  );

  return (
    <div
      ref={setNodeRef}
      className={`${styles.card} ${isLocked ? '' : styles.draggable} ${isDragging ? styles.dragging : ''}`}
    >
      {content}
    </div>
  );
};
