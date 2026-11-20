import { ArrowRightOutlined } from '@ant-design/icons';
import { getJobStatusChangeError } from '@shared/helpers';
import { Button } from 'antd';

import { HoverTooltip } from '@/components';
import { useChangeJobStatusMutation } from '@/api';
import { JOB_STATUS_LABELS } from '@/constants';
import { useToast } from '@/hooks';

import { NEXT_STEPS } from './constants';
import type { JobNextStepPropsInterface } from './types';

/** One-click forward step (Schedule → Start → Complete); applies optimistically. */
export const JobNextStep = (props: JobNextStepPropsInterface) => {
  const { job } = props;
  const toast = useToast();
  const { mutate, isPending } = useChangeJobStatusMutation();
  const step = NEXT_STEPS[job.status];

  if (!step) {
    return null;
  }

  const needsCrew =
    getJobStatusChangeError(job.status, step.status, Boolean(job.crewId)) === 'needs_crew';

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
    <HoverTooltip title={needsCrew ? 'Assign a crew first (Edit the job)' : undefined}>
      <Button
        type="primary"
        icon={<ArrowRightOutlined />}
        iconPlacement="end"
        onClick={handleClick}
        disabled={needsCrew || isPending}
      >
        {step.label}
      </Button>
    </HoverTooltip>
  );
};
