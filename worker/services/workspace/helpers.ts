import { CLONE_TEMPLATE_STATEMENTS, WORKSPACE_DATA_TABLES } from './constants';

export const toIsoSeconds = (date: Date): string => `${date.toISOString().slice(0, 19)}Z`;

export const getTodayUtc = (): string => new Date().toISOString().slice(0, 10);

export const buildDeleteDataStatements = (db: D1Database, workspaceId: string) =>
  WORKSPACE_DATA_TABLES.map((table) =>
    db.prepare(`DELETE FROM ${table} WHERE workspace_id = ?1`).bind(workspaceId),
  );

export const buildCloneStatements = (db: D1Database, workspaceId: string) => {
  const today = getTodayUtc();

  // D1 requires the exact number of bindings; only date-converting statements use ?2.
  return CLONE_TEMPLATE_STATEMENTS.map((sql) =>
    sql.includes('?2')
      ? db.prepare(sql).bind(workspaceId, today)
      : db.prepare(sql).bind(workspaceId),
  );
};
