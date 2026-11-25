-- Nothing reads r2_usage (photos left R2) or workspaces.last_seen_at (a workspace has a maximum age).
-- The column stays for one deploy without NOT NULL: the Worker that is live while this runs still
-- writes it, the next one does not. A later migration drops it.
DROP TABLE r2_usage;
DROP INDEX idx_workspaces_last_seen_at;
ALTER TABLE workspaces DROP COLUMN last_seen_at;
ALTER TABLE workspaces ADD COLUMN last_seen_at TEXT;
