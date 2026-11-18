/** Fixed columns take 730px; the client column gets the rest (at least ~190px). */
export const TABLE_MIN_WIDTH = 920;

/** Column keys that map to API sort fields. */
export const SORTABLE_COLUMNS = {
  name: 'name',
  lifetimeValue: 'lifetimeValue',
  createdAt: 'createdAt',
} as const;
