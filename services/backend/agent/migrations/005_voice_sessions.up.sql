-- Migration: Voice Sessions
-- Created: 2026-03-12
-- Description: Voice session storage for in-app voice interactions

CREATE TABLE IF NOT EXISTS voice_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Identity and ownership
    session_id UUID NOT NULL UNIQUE,              -- External session identifier (for WebSocket)
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,                        -- User who owns the session
    
    -- Session state
    state VARCHAR(32) NOT NULL DEFAULT 'connecting',
    previous_state VARCHAR(32),                   -- For tracking transitions
    
    -- Language and intent
    language VARCHAR(16),                         -- Detected/selected language (en, hi, te, etc.)
    language_confidence DECIMAL(3,2),             -- Confidence in language detection
    intent VARCHAR(64),                           -- Current detected intent
    intent_confidence DECIMAL(3,2),               -- Confidence in intent classification
    
    -- Triage and booking context
    triage_result JSONB,                          -- Triage assessment result
    triage_urgency VARCHAR(16),                   -- 'routine', 'urgent', 'emergency'
    booking_id UUID,                              -- Associated booking if created
    
    -- Safety and emergency
    emergency_flag BOOLEAN NOT NULL DEFAULT FALSE,
    emergency_triggered_at TIMESTAMPTZ,           -- When emergency was detected
    escalation_reason VARCHAR(256),               -- Why escalation occurred
    
    -- Context management
    context_history JSONB NOT NULL DEFAULT '[]',  -- Array of conversation turns
    context_summary TEXT,                         -- Summarized older context
    turn_count INTEGER NOT NULL DEFAULT 0,        -- Number of turns in session
    token_count INTEGER NOT NULL DEFAULT 0,       -- Current token usage
    token_budget INTEGER NOT NULL DEFAULT 4096,   -- Max tokens (4096 voice, 8192 chat)
    
    -- Audio/WebSocket metadata
    audio_format VARCHAR(16) DEFAULT 'opus',      -- Input audio format
    sample_rate INTEGER DEFAULT 16000,            -- Audio sample rate
    
    -- Connection tracking
    connected_at TIMESTAMPTZ,                     -- When session became connected
    last_activity_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    disconnected_at TIMESTAMPTZ,                  -- When session ended
    
    -- Expiration and cleanup
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '5 minutes'),
    
    -- Correlation and tracing
    correlation_id VARCHAR(64) NOT NULL,          -- Request trace ID
    client_info JSONB,                            -- Client metadata (app version, device)
    
    -- Timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT chk_state CHECK (state IN (
        'connecting', 'authenticating', 'language_detecting', 
        'listening', 'processing', 'responding', 
        'completed', 'disconnected', 'error'
    )),
    CONSTRAINT chk_language_confidence CHECK (
        language_confidence IS NULL OR (language_confidence >= 0 AND language_confidence <= 1)
    ),
    CONSTRAINT chk_intent_confidence CHECK (
        intent_confidence IS NULL OR (intent_confidence >= 0 AND intent_confidence <= 1)
    ),
    CONSTRAINT chk_turn_count CHECK (turn_count >= 0),
    CONSTRAINT chk_token_count CHECK (token_count >= 0),
    CONSTRAINT chk_token_budget CHECK (token_budget > 0)
);

-- Indexes for common query patterns

-- Primary lookup by session_id
CREATE INDEX idx_voice_sessions_session_id 
    ON voice_sessions(session_id);

-- Tenant + user lookups (for session history)
CREATE INDEX idx_voice_sessions_tenant_user 
    ON voice_sessions(tenant_id, user_id, created_at DESC);

-- Active sessions by tenant (for monitoring)
CREATE INDEX idx_voice_sessions_tenant_state 
    ON voice_sessions(tenant_id, state) 
    WHERE state NOT IN ('completed', 'disconnected', 'error');

-- Expiry cleanup (for background jobs)
CREATE INDEX idx_voice_sessions_expires_at 
    ON voice_sessions(expires_at) 
    WHERE state NOT IN ('completed', 'disconnected', 'error');

-- Emergency sessions (priority lookup)
CREATE INDEX idx_voice_sessions_emergency 
    ON voice_sessions(tenant_id, emergency_flag, created_at DESC) 
    WHERE emergency_flag = TRUE;

-- Correlation tracing
CREATE INDEX idx_voice_sessions_correlation 
    ON voice_sessions(correlation_id);

-- Booking association
CREATE INDEX idx_voice_sessions_booking 
    ON voice_sessions(booking_id) 
    WHERE booking_id IS NOT NULL;

-- Partial index for recent active sessions
CREATE INDEX idx_voice_sessions_active_recent 
    ON voice_sessions(last_activity_at DESC) 
    WHERE state IN ('listening', 'processing', 'responding');

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_voice_sessions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_voice_sessions_updated_at
    BEFORE UPDATE ON voice_sessions
    FOR EACH ROW
    EXECUTE FUNCTION update_voice_sessions_updated_at();

-- Comments for documentation
COMMENT ON TABLE voice_sessions IS 'Voice session state for in-app voice interactions';
COMMENT ON COLUMN voice_sessions.session_id IS 'External UUID used in WebSocket protocol';
COMMENT ON COLUMN voice_sessions.state IS 'Current state in session state machine';
COMMENT ON COLUMN voice_sessions.context_history IS 'Array of conversation turns: [{role, content, timestamp, tokens}]';
COMMENT ON COLUMN voice_sessions.emergency_flag IS 'Set when emergency keywords detected - never unset once triggered';
COMMENT ON COLUMN voice_sessions.token_budget IS '4096 for voice, 8192 for chat mode';
COMMENT ON COLUMN voice_sessions.expires_at IS 'Session timeout - extended on activity';
