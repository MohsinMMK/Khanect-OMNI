-- Revert profile status column
DROP INDEX IF EXISTS idx_profiles_status;
ALTER TABLE profiles DROP COLUMN IF EXISTS status;
