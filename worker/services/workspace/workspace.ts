import type { WorkspaceInterface } from '@shared/types';

import {
  CLEANUP_BATCH_SIZE,
  LAST_SEEN_REFRESH_MINUTES,
  RATE_LIMITS,
  WORKSPACE_TTL_HOURS,
} from '../../constants';
import { getClientIpHash } from '../../helpers';
import { deletePhotoKeys, getWorkspacePhotoKeys } from '../photos';
import { enforceRateLimit } from '../rate-limit';
import { buildCloneStatements, buildDeleteDataStatements, toIsoSeconds } from './helpers';
import type { WorkspaceRowInterface } from './types';

export const isWorkspaceId = (value: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value);

const createWorkspace = async (db: D1Database, request: Request): Promise<WorkspaceInterface> => {
  await enforceRateLimit(
    db,
    `workspace-create:${await getClientIpHash(request)}`,
    RATE_LIMITS.workspaceCreation,
  );

  const id = crypto.randomUUID();
  const now = toIsoSeconds(new Date());

  // A batch runs as one transaction: the workspace appears complete or not at all.
  await db.batch([
    db
      .prepare('INSERT INTO workspaces (id, created_at, last_seen_at) VALUES (?1, ?2, ?2)')
      .bind(id, now),
    ...buildCloneStatements(db, id),
  ]);

  return { id, createdAt: now, isNew: true };
};

/** Returns the visitor's workspace, creating a fresh copy of the template when needed. */
export const resolveWorkspace = async (
  db: D1Database,
  request: Request,
  cookieWorkspaceId: string | null,
): Promise<WorkspaceInterface> => {
  if (!cookieWorkspaceId || !isWorkspaceId(cookieWorkspaceId)) {
    return createWorkspace(db, request);
  }

  const row = await db
    .prepare('SELECT id, created_at, last_seen_at FROM workspaces WHERE id = ?1')
    .bind(cookieWorkspaceId)
    .first<WorkspaceRowInterface>();

  if (!row) {
    return createWorkspace(db, request);
  }

  const refreshBefore = toIsoSeconds(new Date(Date.now() - LAST_SEEN_REFRESH_MINUTES * 60_000));

  if (row.last_seen_at < refreshBefore) {
    await db
      .prepare('UPDATE workspaces SET last_seen_at = ?2 WHERE id = ?1')
      .bind(row.id, toIsoSeconds(new Date()))
      .run();
  }

  return { id: row.id, createdAt: row.created_at, isNew: false };
};

/** Replaces all workspace data with a fresh copy of the template and deletes its uploads. */
export const resetWorkspace = async (db: D1Database, bucket: R2Bucket, workspaceId: string) => {
  await enforceRateLimit(db, `workspace-reset:${workspaceId}`, RATE_LIMITS.workspaceReset);
  const photoKeys = await getWorkspacePhotoKeys(db, workspaceId);

  await db.batch([
    ...buildDeleteDataStatements(db, workspaceId),
    ...buildCloneStatements(db, workspaceId),
    db
      .prepare('UPDATE workspaces SET last_seen_at = ?2 WHERE id = ?1')
      .bind(workspaceId, toIsoSeconds(new Date())),
  ]);
  await deletePhotoKeys(db, bucket, photoKeys);
};

/**
 * Deletes workspaces inactive for longer than the TTL with their uploads. Returns how many were
 * deleted.
 */
export const deleteExpiredWorkspaces = async (
  db: D1Database,
  bucket: R2Bucket,
): Promise<number> => {
  const expiredBefore = toIsoSeconds(new Date(Date.now() - WORKSPACE_TTL_HOURS * 60 * 60_000));
  const { results } = await db
    .prepare('SELECT id FROM workspaces WHERE last_seen_at < ?1 ORDER BY last_seen_at LIMIT ?2')
    .bind(expiredBefore, CLEANUP_BATCH_SIZE)
    .all<Pick<WorkspaceRowInterface, 'id'>>();

  for (const { id } of results) {
    const photoKeys = await getWorkspacePhotoKeys(db, id);

    await db.batch([
      ...buildDeleteDataStatements(db, id),
      db.prepare('DELETE FROM workspaces WHERE id = ?1').bind(id),
    ]);
    await deletePhotoKeys(db, bucket, photoKeys);
  }

  return results.length;
};
