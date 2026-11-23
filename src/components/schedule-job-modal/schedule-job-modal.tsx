import { lazy, Suspense } from 'react';

import { focusElementById, focusElementIfLost } from '@/helpers';
import { useRequestJobMove } from '@/hooks';

import { getJobStatusControlId } from '../job-status-control';
import type { MoveJobRequestType } from '../move-job-modal';
import { MOVE_JOB_MODAL_LOADER } from './constants';
import type { ScheduleJobModalPropsInterface } from './types';

const MoveJobModal = lazy(() =>
  MOVE_JOB_MODAL_LOADER().then((module) => ({ default: module.MoveJobModal })),
);

/** "Schedule job #N": the day and the crew of a new job without a crew. */
export const ScheduleJobModal = (props: ScheduleJobModalPropsInterface) => {
  const { scheduleJob, getFocusTargetId = getJobStatusControlId, onScheduled } = props;
  const { schedulingJob, crews, closeSchedule } = scheduleJob;
  const requestMove = useRequestJobMove();

  if (!schedulingJob) {
    return null;
  }

  const focusTargetId = getFocusTargetId(schedulingJob.id);

  const handleMove: MoveJobRequestType = async (variables) => {
    const isStarted = await requestMove(variables, true, () =>
      // The job may have left the view, or a confirm after the answer left the focus nowhere.
      focusElementIfLost(focusTargetId),
    );

    if (isStarted) {
      onScheduled?.(schedulingJob);
    }

    return isStarted;
  };

  const handleClose = () => {
    closeSchedule();
    focusElementById(focusTargetId);
  };

  return (
    <Suspense fallback={null}>
      <MoveJobModal
        job={schedulingJob}
        crews={crews}
        isScheduling
        onMove={handleMove}
        onClose={handleClose}
      />
    </Suspense>
  );
};
