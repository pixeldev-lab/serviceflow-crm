import { ApiError } from '../../helpers';
import {
  ADD_USAGE_SQL,
  ENSURE_USAGE_ROW_SQL,
  R2_BUDGET,
  R2_PAGE_SIZE,
  RESERVE_OPERATIONS_SQL,
  RESERVE_STORAGE_SQL,
  SET_USAGE_SQL,
  STORAGE_USAGE_KEY,
  UPLOAD_OPERATIONS,
} from './constants';
import { toBatches, toOperationsUsageKey, toWorkspaceIdFromKey } from './helpers';
import type { PhotoReconcileResultInterface, WorkspaceIdRowInterface } from './types';

export const BUDGET_EXCEEDED_MESSAGE =
  "Photo uploads are paused: the demo's storage budget is used up. Please try again later.";

const ensureRows = (db: D1Database, operationsKey: string) => [
  db.prepare(ENSURE_USAGE_ROW_SQL).bind(operationsKey),
  db.prepare(ENSURE_USAGE_ROW_SQL).bind(STORAGE_USAGE_KEY),
];

/**
 * Reserves an upload's two R2 writes and its bytes in one transaction, before anything reaches
 * R2. Refuses when the month's operations or the stored bytes would leave the budget. A
 * reservation is never given back (a failed or deleted upload leaves the counters higher), so
 * the counters can only overestimate; the hourly reconcile sets the real storage.
 */
export const reservePhotoUpload = async (db: D1Database, bytes: number, now = new Date()) => {
  const operationsKey = toOperationsUsageKey(now);
  const results = await db.batch([
    ...ensureRows(db, operationsKey),
    db
      .prepare(RESERVE_OPERATIONS_SQL)
      .bind(
        operationsKey,
        UPLOAD_OPERATIONS,
        R2_BUDGET.classAOperationsPerMonth,
        STORAGE_USAGE_KEY,
        bytes,
        R2_BUDGET.storageBytes,
      ),
    db.prepare(RESERVE_STORAGE_SQL).bind(STORAGE_USAGE_KEY, bytes),
  ]);

  if ((results[2]?.meta.changes ?? 0) === 0) {
    throw new ApiError('RATE_LIMITED', BUDGET_EXCEEDED_MESSAGE);
  }
};

/** Counts R2 calls that must not be refused (deletes, lists), so later uploads see them. */
export const recordPhotoOperations = async (db: D1Database, count: number, now = new Date()) => {
  if (count === 0) {
    return;
  }

  const operationsKey = toOperationsUsageKey(now);

  await db.batch([
    ...ensureRows(db, operationsKey),
    db.prepare(ADD_USAGE_SQL).bind(operationsKey, count),
  ]);
};

/** Deletes R2 keys in batches and counts each call. */
export const deletePhotoKeys = async (db: D1Database, bucket: R2Bucket, keys: string[]) => {
  const batches = toBatches(keys, R2_PAGE_SIZE);

  for (const batch of batches) {
    await bucket.delete(batch);
  }

  await recordPhotoOperations(db, batches.length);
};

/**
 * Hourly safety net: lists the whole bucket, deletes files of workspaces that no longer exist
 * (left by a request that failed halfway) and sets the storage counter to the real total.
 * Workspaces are read after the listing, so a file listed belongs to a workspace that existed
 * before its upload.
 */
export const reconcilePhotoStorage = async (
  db: D1Database,
  bucket: R2Bucket,
): Promise<PhotoReconcileResultInterface> => {
  const objects: R2Object[] = [];
  let listCalls = 0;
  let cursor: string | undefined;

  do {
    const listed = await bucket.list({ limit: R2_PAGE_SIZE, cursor });
    listCalls += 1;
    objects.push(...listed.objects);
    cursor = listed.truncated ? listed.cursor : undefined;
  } while (cursor);

  const { results } = await db.prepare('SELECT id FROM workspaces').all<WorkspaceIdRowInterface>();
  const workspaceIds = new Set(results.map((row) => row.id));
  const isOrphan = (object: R2Object) => {
    const workspaceId = toWorkspaceIdFromKey(object.key);

    return !workspaceId || !workspaceIds.has(workspaceId);
  };
  const orphans = objects.filter(isOrphan);
  const storedBytes = objects
    .filter((object) => !isOrphan(object))
    .reduce((sum, object) => sum + object.size, 0);

  if (orphans.length > 0) {
    await deletePhotoKeys(
      db,
      bucket,
      orphans.map((object) => object.key),
    );
  }

  const operationsKey = toOperationsUsageKey(new Date());

  await db.batch([
    ...ensureRows(db, operationsKey),
    db.prepare(ADD_USAGE_SQL).bind(operationsKey, listCalls),
    db.prepare(SET_USAGE_SQL).bind(STORAGE_USAGE_KEY, storedBytes),
  ]);

  return { storedBytes, deletedOrphans: orphans.length };
};
