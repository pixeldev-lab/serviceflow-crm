import { getJobStatusChangeError } from '@shared/helpers';
import type { JobStatusType } from '@shared/types';

import { useChangeJobStatusMutation } from '@/api';
import { JOB_STATUS_LABELS } from '@/constants';
import { focusElementIfLost } from '@/helpers';
import { useToast } from '@/hooks';

import { JobStatusTag } from '../job-status-tag';
import { StatusMenuButton, type StatusMenuClickHandlerType } from '../status-menu-button';
import { getJobStatusControlId, getStatusMenuItems } from './helpers';
import type { JobStatusControlPropsInterface } from './types';

/** Status tag that opens the allowed status changes; the change shows at once. */
export const JobStatusControl = (props: JobStatusControlPropsInterface) => {
  const { jobId, status, hasCrew, excludedStatuses, onScheduleRequest, onStatusChange } = props;
  const toast = useToast();
  const { mutateAsync } = useChangeJobStatusMutation();
  const items = getStatusMenuItems(status, hasCrew, excludedStatuses);

  const handleMenuClick: StatusMenuClickHandlerType = ({ key, domEvent }) => {
    domEvent.stopPropagation();
    const next = key as JobStatusType;

    if (getJobStatusChangeError(status, next, hasCrew) === 'needs_crew') {
      // The same key press would also activate the button the opened dialog focuses.
      domEvent.preventDefault();
      onScheduleRequest();

      return;
    }

    onStatusChange?.(next);

    // The new status may take the job out of this view, so the control can unmount before the
    // answer; per-call `mutate` callbacks would be lost with it.
    mutateAsync({ jobId, status: next })
      .then(() => {
        toast.success(`Job marked as ${JOB_STATUS_LABELS[next].toLowerCase()}.`);
      }, toast.error)
      // A finished job moves down the list or becomes a plain tag, and the focus would be lost.
      .finally(() => focusElementIfLost(getJobStatusControlId(jobId)));
  };

  if (items.length === 0) {
    return <JobStatusTag status={status} />;
  }

  return (
    <StatusMenuButton
      id={getJobStatusControlId(jobId)}
      label={JOB_STATUS_LABELS[status]}
      items={items}
      onMenuClick={handleMenuClick}
    >
      <JobStatusTag status={status} hasMenu />
    </StatusMenuButton>
  );
};
