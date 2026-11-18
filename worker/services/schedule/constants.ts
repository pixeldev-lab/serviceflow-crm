import { JOB_LIST_FROM_SQL, JOB_LIST_SELECT_SQL } from '../jobs';

/** Jobs of a date range (?2…?3) in grid order; cancelled jobs are not on the schedule. */
export const SCHEDULE_JOBS_SQL = `${JOB_LIST_SELECT_SQL} ${JOB_LIST_FROM_SQL}
  WHERE j.workspace_id = ?1 AND j.scheduled_date BETWEEN ?2 AND ?3 AND j.status <> 'cancelled'
  ORDER BY j.scheduled_date, j.start_time, j.number`;

export const SCHEDULE_CREWS_SQL =
  'SELECT id, name, color FROM crews WHERE workspace_id = ?1 ORDER BY name';
