import type { JobListItemInterface } from '@shared/types';
import { useCallback } from 'react';

import { useTeamQuery } from '@/api';

import { useToast } from '../use-toast';
import { useWorkspaceState } from '../use-workspace-state';
import type { ScheduleJobHandlerType, ScheduleJobInterface } from './types';

/**
 * State of the "Schedule job #N" dialog for a new job without a crew; pass it to
 * `ScheduleJobModal`. The page owns it, so a row that moves or unmounts does not take the dialog
 * with it.
 */
export const useScheduleJob = (): ScheduleJobInterface => {
  const toast = useToast();
  const { data: team, error, refetch } = useTeamQuery();
  const [schedulingJob, setSchedulingJob] = useWorkspaceState<JobListItemInterface>();

  /** Scheduling needs the crews; without them the reason is shown instead of an empty dialog. */
  const requestSchedule = useCallback<ScheduleJobHandlerType>(
    (job) => {
      if (team) {
        setSchedulingJob(job);

        return;
      }

      toast.error(error ?? 'Crews are still loading. Try again in a moment.');
      void refetch();
    },
    [team, error, refetch, setSchedulingJob, toast],
  );

  const closeSchedule = () => {
    setSchedulingJob(null);
  };

  return { schedulingJob, crews: team?.crews ?? [], requestSchedule, closeSchedule };
};
