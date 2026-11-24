import { DragOverlay, useDndContext } from '@dnd-kit/core';
import { useMemo } from 'react';

import { JobStatusTag } from '@/components';

import { getDraggedJob } from '../../helpers';
import { BoardCardContent } from '../board-card-content';
import styles from './styles.module.css';

/** The copy of the dragged card. Renders on every move of the pointer, so its content is kept. */
export const BoardDragOverlay = () => {
  const { active } = useDndContext();
  const job = getDraggedJob(active?.data.current);

  const copy = useMemo(
    () =>
      job && (
        <div className={styles.overlay}>
          <BoardCardContent
            job={job}
            title={job.title}
            status={<JobStatusTag status={job.status} hasMenu />}
          />
        </div>
      ),
    [job],
  );

  // No drop animation: the card is already in its new column when the pointer is released.
  return <DragOverlay dropAnimation={null}>{copy}</DragOverlay>;
};
