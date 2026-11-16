import { RATE_LIMIT_WINDOW_SECONDS } from '../../constants';
import { ApiError } from '../../helpers';

/**
 * Fixed-window counter in D1. One write per check, which is acceptable because it only
 * guards expensive operations (workspace creation and reset).
 */
export const enforceRateLimit = async (db: D1Database, key: string, limit: number) => {
  const windowStart =
    Math.floor(Date.now() / 1000 / RATE_LIMIT_WINDOW_SECONDS) * RATE_LIMIT_WINDOW_SECONDS;

  const row = await db
    .prepare(
      `INSERT INTO rate_limits (key, window_start, count) VALUES (?1, ?2, 1)
       ON CONFLICT (key) DO UPDATE SET
         count = CASE WHEN window_start = excluded.window_start THEN count + 1 ELSE 1 END,
         window_start = excluded.window_start
       RETURNING count`,
    )
    .bind(key, windowStart)
    .first<{ count: number }>();

  if (row && row.count > limit) {
    throw new ApiError('RATE_LIMITED', 'Too many requests. Please try again later.');
  }
};

export const deleteExpiredRateLimits = async (db: D1Database) => {
  const currentWindowStart =
    Math.floor(Date.now() / 1000 / RATE_LIMIT_WINDOW_SECONDS) * RATE_LIMIT_WINDOW_SECONDS;

  await db
    .prepare('DELETE FROM rate_limits WHERE window_start < ?1')
    .bind(currentWindowStart)
    .run();
};
