-- Rollback: Voice Escalations
-- Removes escalation tracking columns from voice_sessions

DROP INDEX IF EXISTS idx_voice_sessions_escalated;

ALTER TABLE voice_sessions
    DROP COLUMN IF EXISTS escalated_at,
    DROP COLUMN IF EXISTS escalation_keyword;
