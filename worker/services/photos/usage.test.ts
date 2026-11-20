import { DatabaseSync } from 'node:sqlite';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import usageMigration from '../../migrations/0005_r2_usage.sql?raw';

import { R2_BUDGET, STORAGE_USAGE_KEY } from './constants';
import { getWorkspacePhotoKeys } from './photos';
import { recordPhotoOperations, reconcilePhotoStorage, reservePhotoUpload } from './usage';

type SqlValueType = string | number | null;

/**
 * D1 over a real in-memory SQLite (Node's built-in driver): the budget's guarantees live in SQL
 * (one transaction, `changes()` of the previous statement), so they are tested for real.
 */
const createSqliteD1 = () => {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(usageMigration);
  sqlite.exec('CREATE TABLE workspaces (id TEXT PRIMARY KEY)');
  sqlite.exec('CREATE TABLE jobs (workspace_id TEXT NOT NULL, id TEXT NOT NULL, photos TEXT)');

  const prepare = (sql: string) => {
    let params: SqlValueType[] = [];
    const statement = {
      bind: (...values: SqlValueType[]) => {
        params = values;
        return statement;
      },
      all: async () => ({ results: sqlite.prepare(sql).all(...params) }),
      first: async () => sqlite.prepare(sql).get(...params) ?? null,
      run: async () => ({ meta: { changes: Number(sqlite.prepare(sql).run(...params).changes) } }),
    };

    return statement;
  };
  // Like D1: the statements of a batch run in one transaction.
  const batch = async (statements: ReturnType<typeof prepare>[]) => {
    sqlite.exec('BEGIN');

    try {
      const results = [];

      for (const statement of statements) {
        results.push(await statement.run());
      }

      sqlite.exec('COMMIT');

      return results;
    } catch (error) {
      sqlite.exec('ROLLBACK');
      throw error;
    }
  };
  const usage = (key: string) =>
    (sqlite.prepare('SELECT value FROM r2_usage WHERE key = ?').get(key) as { value: number })
      ?.value ?? 0;

  // Only the methods the services call are implemented.
  return { db: { prepare, batch } as unknown as D1Database, sqlite, usage };
};

const NOW = new Date('2026-11-20T10:00:00Z');
const OPERATIONS_KEY = 'class_a:2026-11';

let d1 = createSqliteD1();

beforeEach(() => {
  d1 = createSqliteD1();
});

describe('reservePhotoUpload', () => {
  it("counts two writes and the upload's bytes", async () => {
    await reservePhotoUpload(d1.db, 300_000, NOW);
    await reservePhotoUpload(d1.db, 200_000, NOW);

    expect(d1.usage(OPERATIONS_KEY)).toBe(4);
    expect(d1.usage(STORAGE_USAGE_KEY)).toBe(500_000);
  });

  it('refuses when the month has no operations left, and changes no counter', async () => {
    await reservePhotoUpload(d1.db, 100, NOW);
    d1.sqlite
      .prepare('UPDATE r2_usage SET value = ? WHERE key = ?')
      .run(R2_BUDGET.classAOperationsPerMonth - 1, OPERATIONS_KEY);

    await expect(reservePhotoUpload(d1.db, 100, NOW)).rejects.toMatchObject({
      code: 'RATE_LIMITED',
    });
    expect(d1.usage(OPERATIONS_KEY)).toBe(R2_BUDGET.classAOperationsPerMonth - 1);
    expect(d1.usage(STORAGE_USAGE_KEY)).toBe(100);
  });

  it('refuses when the storage would leave the budget, and changes no counter', async () => {
    await reservePhotoUpload(d1.db, R2_BUDGET.storageBytes - 1000, NOW);

    await expect(reservePhotoUpload(d1.db, 1001, NOW)).rejects.toMatchObject({
      code: 'RATE_LIMITED',
    });
    expect(d1.usage(OPERATIONS_KEY)).toBe(2);
    expect(d1.usage(STORAGE_USAGE_KEY)).toBe(R2_BUDGET.storageBytes - 1000);

    // Exactly up to the limit still fits.
    await reservePhotoUpload(d1.db, 1000, NOW);
    expect(d1.usage(STORAGE_USAGE_KEY)).toBe(R2_BUDGET.storageBytes);
  });

  it('starts the operations of a new month from zero, the storage carries over', async () => {
    d1.sqlite
      .prepare('INSERT INTO r2_usage (key, value) VALUES (?, ?)')
      .run(OPERATIONS_KEY, R2_BUDGET.classAOperationsPerMonth);

    await expect(reservePhotoUpload(d1.db, 100, NOW)).rejects.toMatchObject({
      code: 'RATE_LIMITED',
    });
    await reservePhotoUpload(d1.db, 100, new Date('2026-12-01T00:00:00Z'));

    expect(d1.usage('class_a:2026-12')).toBe(2);
    expect(d1.usage(STORAGE_USAGE_KEY)).toBe(100);
  });
});

describe('recordPhotoOperations', () => {
  it('adds calls that are never refused (deletes, lists) to the month', async () => {
    await recordPhotoOperations(d1.db, 3, NOW);
    await recordPhotoOperations(d1.db, 0, NOW);

    expect(d1.usage(OPERATIONS_KEY)).toBe(3);
  });
});

/** R2 stand-in for listing: one key per page, so paging is exercised. */
const createListedBucket = (objects: { key: string; size: number }[]) => {
  const stored = new Map(objects.map((object) => [object.key, object.size]));
  const bucket = {
    list: vi.fn(async ({ cursor }: { cursor?: string }) => {
      const keys = [...stored.keys()].sort().filter((key) => !cursor || key > cursor);
      const page = keys.slice(0, 1);

      return {
        objects: page.map((key) => ({ key, size: stored.get(key) })),
        truncated: keys.length > 1,
        cursor: page.at(-1),
      };
    }),
    delete: vi.fn(async (keys: string[]) => {
      keys.forEach((key) => stored.delete(key));
    }),
  };

  return { bucket: bucket as unknown as R2Bucket, stored, mock: bucket };
};

describe('reconcilePhotoStorage', () => {
  it('deletes files of deleted workspaces and sets the storage to the real total', async () => {
    vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
    d1.sqlite.exec("INSERT INTO workspaces (id) VALUES ('ws_live')");
    d1.sqlite.exec(`INSERT INTO r2_usage (key, value) VALUES ('${STORAGE_USAGE_KEY}', 999999)`);
    const { bucket, stored, mock } = createListedBucket([
      { key: 'ws/ws_live/pho_1.webp', size: 300 },
      { key: 'ws/ws_live/pho_1-thumb.webp', size: 30 },
      { key: 'ws/ws_gone/pho_2.webp', size: 500 },
    ]);

    const result = await reconcilePhotoStorage(d1.db, bucket);

    expect(result).toEqual({ storedBytes: 330, deletedOrphans: 1 });
    expect([...stored.keys()].sort()).toEqual([
      'ws/ws_live/pho_1-thumb.webp',
      'ws/ws_live/pho_1.webp',
    ]);
    expect(d1.usage(STORAGE_USAGE_KEY)).toBe(330);
    // Three list pages and one delete call.
    expect(mock.list).toHaveBeenCalledTimes(3);
    expect(d1.usage(OPERATIONS_KEY)).toBe(4);
    vi.useRealTimers();
  });
});

describe('getWorkspacePhotoKeys', () => {
  it("returns the R2 keys of the workspace's uploads only", async () => {
    const photos = (before: string[], after: string[]) =>
      JSON.stringify({
        before: before.map((id) => ({
          id,
          src: id.startsWith('pho_') ? `/api/photos/${id}.webp` : `/images/jobs/${id}.webp`,
          thumb: id.startsWith('pho_')
            ? `/api/photos/${id}-thumb.jpg`
            : `/images/jobs/thumbs/${id}.webp`,
        })),
        after: after.map((id) => ({
          id,
          src: `/api/photos/${id}.webp`,
          thumb: `/api/photos/${id}-thumb.webp`,
        })),
      });
    const insert = d1.sqlite.prepare(
      'INSERT INTO jobs (workspace_id, id, photos) VALUES (?, ?, ?)',
    );
    insert.run('ws_1', 'job_1', photos(['lawn-care-before', 'pho_aaa'], ['pho_bbb']));
    insert.run('ws_1', 'job_2', photos([], []));
    insert.run('ws_2', 'job_1', photos(['pho_ccc'], []));

    const keys = await getWorkspacePhotoKeys(d1.db, 'ws_1');

    expect(keys.sort()).toEqual([
      'ws/ws_1/pho_aaa-thumb.jpg',
      'ws/ws_1/pho_aaa.webp',
      'ws/ws_1/pho_bbb-thumb.webp',
      'ws/ws_1/pho_bbb.webp',
    ]);
  });
});
