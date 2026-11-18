import { addDays, getWeekStart } from '@shared/helpers';
import type { ScheduleQueryType } from '@shared/schemas';
import type { ScheduleInterface } from '@shared/types';

import { getTodayUtc } from '../../helpers';
import { type JobListRowInterface, toJobListItem } from '../jobs';
import { SCHEDULE_CREWS_SQL, SCHEDULE_JOBS_SQL } from './constants';
import type { ScheduleCrewRowInterface } from './types';

/** The week (Monday to Sunday) of the requested date, grouped by crew. */
export const getSchedule = async (
  db: D1Database,
  workspaceId: string,
  query: ScheduleQueryType,
): Promise<ScheduleInterface> => {
  const weekStart = getWeekStart(query.date ?? getTodayUtc());
  const weekEnd = addDays(weekStart, 6);
  const [crewsResult, jobsResult] = await db.batch<unknown>([
    db.prepare(SCHEDULE_CREWS_SQL).bind(workspaceId),
    db.prepare(SCHEDULE_JOBS_SQL).bind(workspaceId, weekStart, weekEnd),
  ]);
  const crewRows = (crewsResult?.results ?? []) as ScheduleCrewRowInterface[];
  const jobs = ((jobsResult?.results ?? []) as JobListRowInterface[]).map(toJobListItem);

  return {
    weekStart,
    weekEnd,
    crews: crewRows.map((crew) => ({
      ...crew,
      jobs: jobs.filter((job) => job.crewId === crew.id),
    })),
    unassignedJobs: jobs.filter((job) => job.crewId === null),
  };
};
