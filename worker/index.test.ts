import { describe, expect, it } from 'vitest';

import worker from './index';
import { CLEANUP_BATCH_SIZE } from './constants';

/** Free plan: a `batch` counts as one query. */
const D1_QUERIES_PER_RUN = 50;

const EXPIRED_COUNT = 100;

/** D1 and R2 stand-ins of the worst run: every expired workspace has uploads, the bucket an orphan. */
const createFakeEnv = () => {
  const counts = { queries: 0, deletedWorkspaces: 0 };

  const prepare = (sql: string) => {
    let params: unknown[] = [];
    const getRows = () => {
      if (sql.startsWith('SELECT id FROM workspaces WHERE last_seen_at')) {
        return Array.from({ length: EXPIRED_COUNT }, (_, index) => ({ id: `ws_${index}` })).slice(
          0,
          Number(params[1]),
        );
      }

      return sql.includes('json_each')
        ? [{ src: '/api/photos/pho_1.webp', thumb: '/api/photos/pho_1-thumb.webp' }]
        : [];
    };
    const statement = {
      sql,
      bind: (...values: unknown[]) => {
        params = values;
        return statement;
      },
      all: async () => {
        counts.queries += 1;
        return { results: getRows() };
      },
      run: async () => {
        counts.queries += 1;
      },
    };

    return statement;
  };
  const batch = async (statements: ReturnType<typeof prepare>[]) => {
    counts.queries += 1;
    counts.deletedWorkspaces += statements.filter(({ sql }) =>
      sql.startsWith('DELETE FROM workspaces'),
    ).length;

    return [];
  };
  const bucket = {
    list: async () => ({ objects: [{ key: 'ws/gone/pho_2.webp', size: 1 }], truncated: false }),
    delete: async () => undefined,
  };

  // Only the methods the cron calls are implemented.
  return { counts, env: { DB: { prepare, batch }, PHOTOS: bucket } as unknown as Env };
};

describe('scheduled cleanup', () => {
  it('stays within the D1 queries of one run with more expired workspaces than it can delete', async () => {
    const { counts, env } = createFakeEnv();

    await worker.scheduled({} as ScheduledController, env);

    expect(counts.deletedWorkspaces).toBe(CLEANUP_BATCH_SIZE);
    expect(counts.queries).toBeLessThanOrEqual(D1_QUERIES_PER_RUN);
    // The stand-ins take the most expensive paths: 3 queries a workspace, 5 for the rest.
    expect(counts.queries).toBe(CLEANUP_BATCH_SIZE * 3 + 5);
  });
});
