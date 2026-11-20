-- Usage counters that keep the photo bucket inside the R2 free tier (not per workspace):
-- `class_a:YYYY-MM` — R2 write / list / delete calls in that UTC month,
-- `storage_bytes` — stored bytes (raised by every upload, set to the real total by the hourly
-- reconcile in the cron).
CREATE TABLE r2_usage (
  key TEXT PRIMARY KEY,
  value INTEGER NOT NULL DEFAULT 0
);
