/** Phrases D1 uses when a limit is hit; plain SQL errors (SQLITE_*) never count. */
const CAPACITY_ERROR_PATTERN =
  /exceeded|quota|too many requests|overloaded|rate.?limited|daily.+limit|limit.+reached/i;

/**
 * D1 rejects queries once the free-tier daily row limits are spent (until 00:00 UTC),
 * or when the database is overloaded. Both are shown as "demo is at capacity".
 */
export const isD1CapacityError = (error: unknown): boolean =>
  error instanceof Error &&
  error.message.includes('D1') &&
  !error.message.includes('SQLITE_') &&
  CAPACITY_ERROR_PATTERN.test(error.message);
