import { ArrowRightOutlined } from '@ant-design/icons';
import { getJobStatusChangeError, isEarlyStart, isFinalJobStatus } from '@shared/helpers';
import { Button } from 'antd';

import { useChangeJobStatusMutation, useIsJobMoving, useIsJobStatusChanging } from '@/api';
import { JOB_STATUS_LABELS } from '@/constants';
import { focusElementIfLost } from '@/helpers';
import { useConfirmCompletion, useConfirmEarlyStart, useToast } from '@/hooks';

import { JOB_NEXT_STEP_ID, NEXT_STEPS } from './constants';
import type { JobNextStepPropsInterface } from './types';

/**
 * Forward step (Schedule → Start → Complete); applies optimistically. Scheduling asks for a crew
 * first; completing, and starting before the job's day, ask to confirm.
 */
export const JobNextStep = (props: JobNextStepPropsInterface) => {
  const { job, onScheduleRequest } = props;
  const toast = useToast();
  const confirmCompletion = useConfirmCompletion();
  const confirmEarlyStart = useConfirmEarlyStart();
  const { mutateAsync } = useChangeJobStatusMutation();
  const isMoving = useIsJobMoving(job.id);
  // Also a change from the status menu beside the title.
  const isStatusSaving = useIsJobStatusChanging(job.id);
  const step = NEXT_STEPS[job.status];

  if (!step) {
    return null;
  }

  const handleClick = async () => {
    if (getJobStatusChangeError(job.status, step.status, Boolean(job.crewId)) === 'needs_crew') {
      onScheduleRequest();

      return;
    }

    if (isFinalJobStatus(step.status) && !(await confirmCompletion({ jobNumber: job.number }))) {
      focusElementIfLost(JOB_NEXT_STEP_ID);

      return;
    }

    if (
      isEarlyStart(step.status, job.scheduledDate) &&
      !(await confirmEarlyStart({ jobNumber: job.number, scheduledDate: job.scheduledDate }))
    ) {
      focusElementIfLost(JOB_NEXT_STEP_ID);

      return;
    }

    // The page may be left while the dialog is open; per-call `mutate` callbacks would be lost.
    mutateAsync({ jobId: job.id, status: step.status })
      .then(() => {
        toast.success(`Job marked as ${JOB_STATUS_LABELS[step.status].toLowerCase()}.`);
      }, toast.error)
      // The last step takes its button away: the focus goes to the page heading.
      .finally(() => focusElementIfLost(JOB_NEXT_STEP_ID));
  };

  return (
    <Button
      id={JOB_NEXT_STEP_ID}
      type="primary"
      icon={<ArrowRightOutlined />}
      iconPlacement="end"
      onClick={() => void handleClick()}
      // A new status shows at once, but the server may not have saved it yet.
      disabled={isStatusSaving || isMoving}
    >
      {step.label}
    </Button>
  );
};
