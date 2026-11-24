import { DragOverlay, useDndContext } from '@dnd-kit/core';
import { useMemo } from 'react';

import { getDraggedJob } from '../../helpers';
import { ScheduleJobCardContent } from '../schedule-job-card-content';
import styles from './styles.module.css';

/** The copy of the dragged card. Renders on every move of the pointer, so its content is kept. */
export const ScheduleDragOverlay = () => {
  const { active } = useDndContext();
  const job = getDraggedJob(active?.data.current);

  const copy = useMemo(
    () =>
      job && (
        <div className={styles.overlay}>
          <ScheduleJobCardContent job={job} />
        </div>
      ),
    [job],
  );

  // No drop animation: the card is already in its new cell when the pointer is released.
  return <DragOverlay dropAnimation={null}>{copy}</DragOverlay>;
};
