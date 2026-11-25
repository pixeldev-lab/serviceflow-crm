import { DatabaseSync } from 'node:sqlite';

import initialMigration from '../migrations/0001_initial_schema.sql?raw';
import sentAtMigration from '../migrations/0002_invoice_sent_at.sql?raw';
import noteMigration from '../migrations/0003_invoice_note.sql?raw';
import type { SqlValueType } from './types';

/** D1 over a real in-memory SQLite (Node's built-in driver) with the app's tables. */
export const createSqliteD1 = () => {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(initialMigration);
  sqlite.exec(sentAtMigration);
  sqlite.exec(noteMigration);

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

  // Only the methods the services call are implemented.
  return { db: { prepare, batch } as unknown as D1Database, sqlite };
};
