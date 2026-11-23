/** Fixed columns take 660px; the client column gets the rest (at least ~200px). */
export const TABLE_MIN_WIDTH = 860;

/** Column keys that map to API sort fields. */
export const SORTABLE_COLUMNS = {
  number: 'number',
  issueDate: 'issueDate',
  dueDate: 'dueDate',
  totalCents: 'totalCents',
} as const;
