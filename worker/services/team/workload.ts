import { addDays, getWeekDates, getWeekStart } from '@shared/helpers';
import type { TeamWorkloadInterface } from '@shared/types';

import { getTodayUtc } from '../../helpers';
import { COMPLETED_PERIOD_DAYS, TEAM_JOB_COUNTS_SQL, TEAM_WORKLOAD_DAYS_SQL } from './constants';
import { toCrewWorkload } from './helpers';
import type {
  CrewJobCountsRowInterface,
  CrewRowInterface,
  CrewWorkloadDayRowInterface,
} from './types';

/** This week's booked hours per crew and day, open and recently completed jobs per crew. */
export const getTeamWorkload = async (
  db: D1Database,
  workspaceId: string,
): Promise<TeamWorkloadInterface> => {
  const today = getTodayUtc();
  const weekStart = getWeekStart(today);
  const weekDates = getWeekDates(weekStart);
  const weekEnd = weekDates[weekDates.length - 1] ?? weekStart;
  const completedSince = addDays(today, -(COMPLETED_PERIOD_DAYS - 1));

  const [crewsResult, daysResult, countsResult] = await db.batch<unknown>([
    db.prepare('SELECT id, name, color FROM crews WHERE workspace_id = ?1').bind(workspaceId),
    db.prepare(TEAM_WORKLOAD_DAYS_SQL).bind(workspaceId, weekStart, weekEnd),
    db.prepare(TEAM_JOB_COUNTS_SQL).bind(workspaceId, completedSince, today),
  ]);
  const crews = (crewsResult?.results ?? []) as CrewRowInterface[];
  const dayRows = (daysResult?.results ?? []) as CrewWorkloadDayRowInterface[];
  const countRows = (countsResult?.results ?? []) as CrewJobCountsRowInterface[];

  return {
    today,
    weekStart,
    weekEnd,
    completedSince,
    crews: crews.map((crew) =>
      toCrewWorkload(
        crew.id,
        weekDates,
        dayRows,
        countRows.find((row) => row.crew_id === crew.id),
      ),
    ),
    unassignedOpenJobCount: countRows.find((row) => row.crew_id === null)?.open_count ?? 0,
  };
};
