export const KPI_PLACEHOLDERS = ['revenue', 'open-jobs', 'overdue', 'average'] as const;

/** Keys match the page grid areas. */
export const PANEL_PLACEHOLDERS = [
  { key: 'trend', rows: 7 },
  { key: 'services', rows: 7 },
  { key: 'today', rows: 5 },
  { key: 'activity', rows: 9 },
] as const;
