-- Rollback: Voice Sessions
-- Removes voice session storage

DROP TRIGGER IF EXISTS trigger_voice_sessions_updated_at ON voice_sessions;
DROP FUNCTION IF EXISTS update_voice_sessions_updated_at();

DROP TABLE IF EXISTS voice_sessions;
