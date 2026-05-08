ALTER TABLE tasks
  DROP COLUMN IF EXISTS completed_by,
  DROP COLUMN IF EXISTS claimed_by,
  DROP COLUMN IF EXISTS claimed_at,
  DROP COLUMN IF EXISTS lock_version;
