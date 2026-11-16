const CAPACITY_ERROR_PATTERN = /exceeded|limit|quota|too many requests|overloaded/i;

/**
 * D1 rejects queries once the free-tier daily row limits are spent (until 00:00 UTC),
 * or when the database is overloaded. Both are shown as "demo is at capacity".
 */
export const isD1CapacityError = (error: unknown): boolean =>
  error instanceof Error &&
  error.message.includes('D1') &&
  CAPACITY_ERROR_PATTERN.test(error.message);
