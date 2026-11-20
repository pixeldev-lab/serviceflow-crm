import { ArrowRightOutlined } from '@ant-design/icons';
import { Button } from 'antd';

import { useChangeJobStatusMutation } from '@/api';
import { JOB_STATUS_LABELS } from '@/constants';
import { useToast } from '@/hooks';

import { NEXT_STEPS } from './constants';
import { isNextStepWaitingForCrew } from './helpers';
import type { JobNextStepPropsInterface } from './types';

/** One-click forward step (Schedule → Start → Complete); applies optimistically. */
export const JobNextStep = (props: JobNextStepPropsInterface) => {
  const { job, hintId } = props;
  const toast = useToast();
  const { mutate, isPending } = useChangeJobStatusMutation();
  const step = NEXT_STEPS[job.status];

  if (!step) {
    return null;
  }

  const needsCrew = isNextStepWaitingForCrew(job);

  const handleClick = () => {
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
      type="primary"
      icon={<ArrowRightOutlined />}
      iconPlacement="end"
      onClick={handleClick}
      disabled={needsCrew || isPending}
      aria-describedby={needsCrew ? hintId : undefined}
    >
      {step.label}
    </Button>
  );
};
