-- Nothing reads or writes the column since migration 0007 and the Worker deployed with it.
ALTER TABLE workspaces DROP COLUMN last_seen_at;
