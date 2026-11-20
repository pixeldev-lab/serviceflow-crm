import { getJobStatusChangeError } from '@shared/helpers';
import type { JobInterface } from '@shared/types';

import { NEXT_STEPS } from './constants';

/** The job's next step needs a crew it does not have yet (a New job without a crew). */
export const isNextStepWaitingForCrew = (job: JobInterface): boolean => {
  const step = NEXT_STEPS[job.status];

  return (
    step !== undefined &&
    getJobStatusChangeError(job.status, step.status, Boolean(job.crewId)) === 'needs_crew'
  );
};
