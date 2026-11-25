import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import worker from './index';
import { CLEANUP_BATCH_SIZE } from './constants';
import { createSqliteD1 } from './testing';

/** Free plan: a `batch` counts as one query. */
const D1_QUERIES_PER_RUN = 50;

const NOW = new Date('2026-11-24T10:00:00Z');
const EXPIRED_AT = '2026-11-23T09:59:59Z';
const ALIVE_AT = '2026-11-23T10:00:00Z';

let d1 = createSqliteD1();

const addWorkspace = (id: string, createdAt: string) => {
  d1.sqlite
    .prepare('INSERT INTO workspaces (id, created_at, last_seen_at) VALUES (?1, ?2, ?2)')
    .run(id, createdAt);
  d1.sqlite
    .prepare("INSERT INTO crews (workspace_id, id, name, color) VALUES (?1, 'crew', 'Oak', '#000')")
    .run(id);
};

const getIds = (sql: string) =>
  (d1.sqlite.prepare(sql).all() as { id: string }[]).map(({ id }) => id).sort();

const runCleanup = () => worker.scheduled({} as ScheduledController, { DB: d1.db } as Env);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: NOW });
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  d1 = createSqliteD1();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('scheduled cleanup', () => {
  it('deletes workspaces older than 24 hours with their data and keeps the others', async () => {
    addWorkspace('expired', EXPIRED_AT);
    addWorkspace('alive', ALIVE_AT);

    await runCleanup();

    expect(getIds('SELECT id FROM workspaces')).toEqual(['alive']);
    expect(getIds('SELECT workspace_id AS id FROM crews')).toEqual(['alive']);
  });

  it('stays within the D1 queries of one run with more expired workspaces than it can delete', async () => {
    const expiredCount = CLEANUP_BATCH_SIZE + 10;
    Array.from({ length: expiredCount }, (_, index) => addWorkspace(`ws_${index}`, EXPIRED_AT));

    const queries = await d1.countQueries(runCleanup);

    expect(getIds('SELECT id FROM workspaces')).toHaveLength(expiredCount - CLEANUP_BATCH_SIZE);
    expect(queries).toBe(CLEANUP_BATCH_SIZE + 2);
    expect(queries).toBeLessThanOrEqual(D1_QUERIES_PER_RUN);
  });
});
