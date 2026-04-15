-- Add status column to profiles table for account lifecycle management
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS status text DEFAULT 'active';

-- Index for fast status lookups in auth middleware
CREATE INDEX IF NOT EXISTS idx_profiles_status ON profiles(status);

-- Backfill existing rows to active
UPDATE profiles
SET status = 'active'
WHERE status IS NULL;
