import { JobStatusTag } from '../job-status-tag';
import { StatusOption } from '../status-option';
import type { JobStatusOptionPropsInterface } from './types';

/** A job status in a menu. */
export const JobStatusOption = (props: JobStatusOptionPropsInterface) => {
  const { status, hint } = props;

  return (
    <StatusOption hint={hint}>
      <JobStatusTag status={status} />
    </StatusOption>
  );
};
