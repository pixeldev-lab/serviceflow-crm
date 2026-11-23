import { getJobMoveError } from '@shared/helpers';
import type { CrewInterface, JobListItemInterface, JobStatusType } from '@shared/types';
import dayjs from 'dayjs';

import { JOB_STATUS_LABELS } from '@/constants';

import { UNASSIGNED_VALUE } from './constants';
import type { CrewOptionInterface, MoveJobFormValuesInterface } from './types';

export const getInitialValues = (
  job: JobListItemInterface,
  isScheduling: boolean,
): MoveJobFormValuesInterface => ({
  scheduledDate: dayjs(job.scheduledDate),
  crewId: isScheduling ? undefined : (job.crewId ?? UNASSIGNED_VALUE),
});

/**
 * Crews, then Unassigned — disabled with the reason when the job needs a crew, left out when a
 * crew has to be chosen.
 */
export const getCrewOptions = (
  crews: CrewInterface[],
  status: JobStatusType,
  isScheduling: boolean,
): CrewOptionInterface[] => {
  const needsCrew = getJobMoveError(status, null) === 'needs_crew';

  const options = crews.map((crew) => ({ value: crew.id, label: crew.name }));

  if (isScheduling) {
    return options;
  }

  return [
    ...options,
    {
      value: UNASSIGNED_VALUE,
      label: needsCrew
        ? `Unassigned — ${JOB_STATUS_LABELS[status].toLowerCase()} jobs need a crew`
        : 'Unassigned',
      disabled: needsCrew,
    },
  ];
};

export const toScheduleInput = (values: MoveJobFormValuesInterface) => ({
  scheduledDate: values.scheduledDate?.format('YYYY-MM-DD') ?? '',
  crewId: values.crewId === UNASSIGNED_VALUE ? null : (values.crewId ?? null),
});

export const isUnchanged = (
  values: MoveJobFormValuesInterface,
  initialValues: MoveJobFormValuesInterface,
): boolean =>
  values.crewId === initialValues.crewId &&
  Boolean(values.scheduledDate?.isSame(initialValues.scheduledDate, 'day'));
