-- Add status column to profiles for revoked user gating
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active';

-- Create index for fast status lookups during auth
CREATE INDEX IF NOT EXISTS idx_profiles_status ON profiles(status);
