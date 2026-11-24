import { useDroppable } from '@dnd-kit/core';

import { getDraggedJob, getDropAction } from '../../helpers';
import type { BoardColumnDataInterface } from '../../types';
import styles from './styles.module.css';
import type { BoardDropAreaPropsInterface } from './types';

/**
 * The frame of a column: a drop target that shows what the dragged card may do there. It renders
 * on every change of the drag, so the jobs are children, which do not render with it.
 */
export const BoardDropArea = (props: BoardDropAreaPropsInterface) => {
  const { status, headingId, isBusy, children } = props;
  const data: BoardColumnDataInterface = { status };
  const { setNodeRef, isOver, active } = useDroppable({ id: status, data });
  const draggedJob = getDraggedJob(active?.data.current);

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

  return (
    <section
      ref={setNodeRef}
      className={`${styles.area} ${dropClassName}`}
      aria-labelledby={headingId}
      aria-busy={isBusy}
    >
      {children}
    </section>
  );
};
