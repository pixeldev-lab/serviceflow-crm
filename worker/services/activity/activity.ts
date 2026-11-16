import { createId } from '../../helpers';
import type { ActivityInputType } from './types';

/** Statement that adds an event to the activity feed; run it in the same batch as the change. */
export const buildActivityStatement = (
  db: D1Database,
  workspaceId: string,
  activity: ActivityInputType,
): D1PreparedStatement =>
  db
    .prepare(
      `INSERT INTO activities (workspace_id, id, type, entity_type, entity_id, message, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`,
    )
    .bind(
      workspaceId,
      createId('act'),
      activity.type,
      activity.entityType,
      activity.entityId,
      activity.message,
    );
