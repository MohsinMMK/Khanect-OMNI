-- Migration: Voice Escalations
-- Created: 2026-04-14
-- Description: Add escalation tracking columns to voice_sessions

ALTER TABLE voice_sessions
    ADD COLUMN IF NOT EXISTS escalated_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS escalation_keyword TEXT;

-- Partial index for escalated sessions (priority lookup)
CREATE INDEX IF NOT EXISTS idx_voice_sessions_escalated
    ON voice_sessions(tenant_id, escalated_at DESC)
    WHERE escalated_at IS NOT NULL;

COMMENT ON COLUMN voice_sessions.escalated_at IS 'When the session was escalated to human support';
COMMENT ON COLUMN voice_sessions.escalation_keyword IS 'Keyword or pattern that triggered escalation';
