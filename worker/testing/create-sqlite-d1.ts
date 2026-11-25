import { DatabaseSync } from 'node:sqlite';

import initialMigration from '../migrations/0001_initial_schema.sql?raw';
import sentAtMigration from '../migrations/0002_invoice_sent_at.sql?raw';
import noteMigration from '../migrations/0003_invoice_note.sql?raw';
import photoObjectsMigration from '../migrations/0004_job_photo_objects.sql?raw';
import usageMigration from '../migrations/0005_r2_usage.sql?raw';
import dropUploadsMigration from '../migrations/0006_drop_uploaded_photos.sql?raw';
import relaxLastSeenMigration from '../migrations/0007_relax_last_seen_at.sql?raw';
import dropLastSeenMigration from '../migrations/0008_drop_last_seen_at.sql?raw';
import type { AsyncActionType, SqlValueType } from './types';

const MIGRATIONS = [
  initialMigration,
  sentAtMigration,
  noteMigration,
  photoObjectsMigration,
  usageMigration,
  dropUploadsMigration,
  relaxLastSeenMigration,
  dropLastSeenMigration,
];

const READ_PATTERN = /^\s*(SELECT|WITH)\b/i;

/** D1 over a real in-memory SQLite (Node's built-in driver) with the app's tables. */
export const createSqliteD1 = () => {
  const sqlite = new DatabaseSync(':memory:');
  MIGRATIONS.forEach((migration) => sqlite.exec(migration));

  /** What D1 counts per Worker run: every call, a batch as one. */
  let queryCount = 0;

  const prepare = (sql: string) => {
    let params: SqlValueType[] = [];
    const execute = () => {
      const statement = sqlite.prepare(sql);

      return READ_PATTERN.test(sql)
        ? { results: statement.all(...params), meta: { changes: 0 } }
        : { results: [], meta: { changes: Number(statement.run(...params).changes) } };
    };
    const prepared = {
      execute,
      bind: (...values: SqlValueType[]) => {
        params = values;

        return prepared;
      },
      all: async () => {
        queryCount += 1;

        return { results: sqlite.prepare(sql).all(...params) };
      },
      first: async () => {
        queryCount += 1;

        return sqlite.prepare(sql).get(...params) ?? null;
      },
      run: async () => {
        queryCount += 1;

        return execute();
      },
    };

    return prepared;
  };
  // Like D1: the statements of a batch run in one transaction.
  const batch = async (statements: ReturnType<typeof prepare>[]) => {
    queryCount += 1;
    sqlite.exec('BEGIN');

    try {
      const results = statements.map((statement) => statement.execute());

      sqlite.exec('COMMIT');

      return results;
    } catch (error) {
      sqlite.exec('ROLLBACK');
      throw error;
    }
  };
  const countQueries = async (action: AsyncActionType) => {
    const countBefore = queryCount;

    await action();

    return queryCount - countBefore;
  };

  // Only the methods the services call are implemented.
  return { db: { prepare, batch } as unknown as D1Database, sqlite, countQueries };
};
