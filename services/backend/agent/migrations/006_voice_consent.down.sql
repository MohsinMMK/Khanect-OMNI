-- Rollback: Voice Consent
-- Removes consent tracking from voice sessions

ALTER TABLE voice_sessions
DROP COLUMN IF EXISTS consent_given,
DROP COLUMN IF EXISTS consent_recorded_at,
DROP COLUMN IF EXISTS consent_purpose;
