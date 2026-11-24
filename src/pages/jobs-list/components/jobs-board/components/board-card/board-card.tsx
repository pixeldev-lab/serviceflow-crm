import { useDraggable } from '@dnd-kit/core';
import { useEffect, useMemo } from 'react';
import { Link } from 'react-router';

import { JobStatusControl } from '@/components';
import { focusElementById } from '@/helpers';
import { useOriginState } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import { canDrag, getCardLinkId } from '../../helpers';
import type { DraggedJobDataInterface } from '../../types';
import { BoardCardContent } from '../board-card-content';
import styles from './styles.module.css';
import type { BoardCardPropsInterface } from './types';

/** A job on the board: the card opens the job, dragging it to another column changes its status. */
export const BoardCard = (props: BoardCardPropsInterface) => {
  const { job, isDragDisabled, focusJobIdRef, onScheduleRequest, onStatusChange } = props;
  const originState = useOriginState('Jobs');
  const isDraggable = canDrag(job);
  const data: DraggedJobDataInterface = { job };
  const { setNodeRef, listeners, isDragging } = useDraggable({
    id: job.id,
    data,
    disabled: !isDraggable || isDragDisabled,
  });

  useEffect(() => {
    if (focusJobIdRef.current === job.id) {
      focusJobIdRef.current = null;
      focusElementById(getCardLinkId(job.id));
    }
  }, [focusJobIdRef, job.id]);

  // Cards render on every change of any drag; a whole board of links and status menus would make
  // it stutter, so only the frame does.
  const content = useMemo(
    () => (
      <BoardCardContent
        job={job}
        title={
          // The link stretches over the card. Only mouse and touch start a drag, so it keeps its
          // role and Enter still opens the job.
          <Link
            {...listeners}
            id={getCardLinkId(job.id)}
            to={buildPath.jobDetails(job.id)}
            state={originState}
            draggable={false}
            className={styles.link}
            title={`#${job.number} ${job.title} · ${job.clientName}`}
          >
            {job.title}
          </Link>
        }
        status={
          <JobStatusControl
            jobId={job.id}
            jobNumber={job.number}
            status={job.status}
            hasCrew={Boolean(job.crewId)}
            scheduledDate={job.scheduledDate}
            onScheduleRequest={() => onScheduleRequest(job)}
            onStatusChange={(status) => onStatusChange(job, status)}
          />
        }
      />
    ),
    [job, listeners, originState, onScheduleRequest, onStatusChange],
  );

  return (
    <div
      ref={setNodeRef}
      className={`${styles.card} ${isDraggable ? styles.draggable : ''} ${isDragging ? styles.dragging : ''}`}
    >
      {content}
    </div>
  );
};
