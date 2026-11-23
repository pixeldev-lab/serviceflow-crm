import type { JobStatusType } from '@shared/types';

import type { NextStepInterface } from './types';

/** The button takes the focus back after the schedule dialog. */
export const JOB_NEXT_STEP_ID = 'job-next-step';

/** The main forward step for each status, shown as the primary action. */
export const NEXT_STEPS: Partial<Record<JobStatusType, NextStepInterface>> = {
  new: { status: 'scheduled', label: 'Schedule' },
  scheduled: { status: 'in_progress', label: 'Start job' },
  in_progress: { status: 'completed', label: 'Complete job' },
};
