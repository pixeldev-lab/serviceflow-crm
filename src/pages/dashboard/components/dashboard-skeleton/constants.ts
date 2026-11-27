export const KPI_PLACEHOLDERS = ['revenue', 'open-jobs', 'overdue', 'average'] as const;

/** Needs attention: about as tall as its usual three or four rows. */
export const ATTENTION_ROWS = 4;

/** Two cards of one grid area: today's schedule and jobs by status. */
export const OPERATIONS_PLACEHOLDERS = ['today', 'statuses'] as const;

/** Keys match the other page grid areas, in the order of the page markup. */
export const PANEL_PLACEHOLDERS = [
  { key: 'trend', rows: 7 },
  { key: 'services', rows: 7 },
  { key: 'activity', rows: 9 },
] as const;
