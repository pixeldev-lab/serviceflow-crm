/** "Completed" on the Team page counts jobs of the last 30 days, today included. */
export const COMPLETED_PERIOD_DAYS = 30;

/** Booked time per crew and day of the week ?2…?3; cancelled and unassigned jobs excluded. */
export const TEAM_WORKLOAD_DAYS_SQL = `
  SELECT crew_id, scheduled_date, SUM(duration_minutes) AS minutes, COUNT(*) AS job_count
  FROM jobs
  WHERE workspace_id = ?1 AND crew_id IS NOT NULL AND status <> 'cancelled'
    AND scheduled_date BETWEEN ?2 AND ?3
  GROUP BY crew_id, scheduled_date`;

/** Open jobs (any date) and jobs completed in ?2…?3 per crew; the NULL crew row is "Unassigned". */
export const TEAM_JOB_COUNTS_SQL = `
  SELECT crew_id,
    COUNT(CASE WHEN status IN ('new', 'scheduled', 'in_progress') THEN 1 END) AS open_count,
    COUNT(CASE WHEN status = 'completed' AND scheduled_date BETWEEN ?2 AND ?3 THEN 1 END)
      AS completed_count
  FROM jobs
  WHERE workspace_id = ?1
  GROUP BY crew_id`;
