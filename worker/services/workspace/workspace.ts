import { WORKSPACE_ID_HEADER, WORKSPACE_TTL_HOURS } from '@shared/constants';
import type { WorkspaceInterface } from '@shared/types';

import { CLEANUP_BATCH_SIZE, RATE_LIMITS, WORKSPACE_COOKIE_NAME } from '../../constants';
import { ApiError, getClientIpHash, readCookie } from '../../helpers';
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
  // last_seen_at is no longer read; its column goes in a later migration.
  await db.batch([
    db
      .prepare('INSERT INTO workspaces (id, created_at, last_seen_at) VALUES (?1, ?2, ?2)')
      .bind(id, now),
    ...buildCloneStatements(db, id),
  ]);

  return { id, createdAt: now, isNew: true };
};

const getExpiredBefore = () =>
  toIsoSeconds(new Date(Date.now() - WORKSPACE_TTL_HOURS * 60 * 60_000));

/** The workspace of the cookie, or null when there is none or its time is over. */
const findWorkspace = async (
  db: D1Database,
  request: Request,
): Promise<WorkspaceInterface | null> => {
  const id = readCookie(request, WORKSPACE_COOKIE_NAME);

  if (!id || !isWorkspaceId(id)) {
    return null;
  }

  const row = await db
    .prepare('SELECT id, created_at FROM workspaces WHERE id = ?1 AND created_at >= ?2')
    .bind(id, getExpiredBefore())
    .first<WorkspaceRowInterface>();

  return row && { id: row.id, createdAt: row.created_at, isNew: false };
};

/** The visitor's workspace, or a fresh copy of the template. Only `GET /api/workspace` creates. */
export const openWorkspace = async (
  db: D1Database,
  request: Request,
): Promise<WorkspaceInterface> =>
  (await findWorkspace(db, request)) ?? createWorkspace(db, request);

/**
 * The visitor's workspace for every other request: an expired one, or one that is not the copy the
 * page was opened with, is refused, so nothing lands in a fresh copy (template ids are the same).
 */
export const requireWorkspace = async (
  db: D1Database,
  request: Request,
): Promise<WorkspaceInterface> => {
  const workspace = await findWorkspace(db, request);
  const pageWorkspaceId = request.headers.get(WORKSPACE_ID_HEADER);

  // Pages loaded before the header existed do not send it.
  if (!workspace || (pageWorkspaceId && pageWorkspaceId !== workspace.id)) {
    throw new ApiError('WORKSPACE_EXPIRED', 'Your demo data has expired.');
  }

  return workspace;
};

/**
 * Replaces all workspace data with a fresh copy of the template, deletes its uploads and starts
 * its time again.
 */
export const resetWorkspace = async (
  db: D1Database,
  bucket: R2Bucket,
  workspaceId: string,
): Promise<WorkspaceInterface> => {
  await enforceRateLimit(db, `workspace-reset:${workspaceId}`, RATE_LIMITS.workspaceReset);
  const photoKeys = await getWorkspacePhotoKeys(db, workspaceId);
  const now = toIsoSeconds(new Date());

  await db.batch([
    ...buildDeleteDataStatements(db, workspaceId),
    ...buildCloneStatements(db, workspaceId),
    db.prepare('UPDATE workspaces SET created_at = ?2 WHERE id = ?1').bind(workspaceId, now),
  ]);
  await deletePhotoKeys(db, bucket, photoKeys);

  return { id: workspaceId, createdAt: now, isNew: false };
};

/** Deletes workspaces older than the TTL with their uploads. Returns how many were deleted. */
export const deleteExpiredWorkspaces = async (
  db: D1Database,
  bucket: R2Bucket,
): Promise<number> => {
  const { results } = await db
    .prepare('SELECT id FROM workspaces WHERE created_at < ?1 ORDER BY created_at LIMIT ?2')
    .bind(getExpiredBefore(), CLEANUP_BATCH_SIZE)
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
