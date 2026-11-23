import { ArrowRightOutlined } from '@ant-design/icons';
import { getJobStatusChangeError } from '@shared/helpers';
import { Button } from 'antd';

import { useChangeJobStatusMutation, useIsJobMoving } from '@/api';
import { JOB_STATUS_LABELS } from '@/constants';
import { useToast } from '@/hooks';

import { JOB_NEXT_STEP_ID, NEXT_STEPS } from './constants';
import type { JobNextStepPropsInterface } from './types';

/** One-click forward step (Schedule → Start → Complete); applies optimistically. Scheduling asks for a crew first. */
export const JobNextStep = (props: JobNextStepPropsInterface) => {
  const { job, onScheduleRequest } = props;
  const toast = useToast();
  const { mutate, isPending } = useChangeJobStatusMutation();
  const isMoving = useIsJobMoving(job.id);
  const step = NEXT_STEPS[job.status];

  if (!step) {
    return null;
  }

  const handleClick = () => {
    if (getJobStatusChangeError(job.status, step.status, Boolean(job.crewId)) === 'needs_crew') {
      onScheduleRequest();

      return;
    }

    mutate(
      { jobId: job.id, status: step.status },
      {
        onSuccess: () => {
          toast.success(`Job marked as ${JOB_STATUS_LABELS[step.status].toLowerCase()}.`);
        },
        onError: (error) => {
          toast.error(error);
        },
      },
    );
  };

  return (
    <Button
      id={JOB_NEXT_STEP_ID}
      type="primary"
      icon={<ArrowRightOutlined />}
      iconPlacement="end"
      onClick={handleClick}
      // A scheduled job shows at once, but the server may not have saved it yet.
      disabled={isPending || isMoving}
    >
      {step.label}
    </Button>
  );
};
