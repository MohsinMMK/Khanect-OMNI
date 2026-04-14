-- Migration: Voice Consent
-- Created: 2026-04-14
-- Description: DPDP consent tracking for voice sessions

ALTER TABLE voice_sessions
ADD COLUMN IF NOT EXISTS consent_given BOOLEAN NOT NULL DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS consent_recorded_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS consent_purpose TEXT;

-- Comments for documentation
COMMENT ON COLUMN voice_sessions.consent_given IS 'Whether user gave consent for voice recording';
COMMENT ON COLUMN voice_sessions.consent_recorded_at IS 'When consent was recorded';
COMMENT ON COLUMN voice_sessions.consent_purpose IS 'Purpose for which consent was given, e.g. voice_assistant';
