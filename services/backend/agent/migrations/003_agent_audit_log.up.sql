-- Migration: Agent Audit Log
-- Created: 2026-03-12
-- Description: Audit trail for AI agent actions and decisions

CREATE TABLE IF NOT EXISTS agent_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    session_id UUID,                              -- Voice/chat session ID (nullable for non-session actions)
    user_id UUID,                                 -- User who triggered the action
    agent_name VARCHAR(64) NOT NULL,              -- Name of the agent handling the request
    action_type VARCHAR(64) NOT NULL,             -- Type of action: 'triage', 'booking', 'query', 'escalation', 'safety_flag', etc.
    action_subtype VARCHAR(64),                   -- Sub-type: 'create', 'cancel', 'reschedule', 'classify', etc.
    request_payload JSONB,                        -- Request data (sanitized, no PII)
    response_payload JSONB,                       -- Response data
    model_used VARCHAR(32),                       -- LLM model used (e.g., 'gemini-2.0-flash')
    tokens_input INTEGER,                         -- Input token count
    tokens_output INTEGER,                        -- Output token count
    latency_ms INTEGER,                           -- Request latency in milliseconds
    confidence_score DECIMAL(3,2),                -- Confidence score (0.00-1.00) for classifications
    escalation_triggered BOOLEAN DEFAULT FALSE,   -- Whether this action triggered escalation
    escalation_reason VARCHAR(256),               -- Reason for escalation
    safety_flags JSONB,                           -- Array of safety flags triggered
    correlation_id VARCHAR(64) NOT NULL,          -- Request correlation ID for tracing
    ip_address INET,                              -- Client IP (hashed/anonymized in production)
    user_agent TEXT,                              -- Client user agent (first 256 chars)
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Indexes for common query patterns
    CONSTRAINT chk_confidence_range CHECK (confidence_score IS NULL OR (confidence_score >= 0 AND confidence_score <= 1))
);

-- Indexes for performance
CREATE INDEX idx_agent_audit_logs_tenant_created 
    ON agent_audit_logs(tenant_id, created_at DESC);

CREATE INDEX idx_agent_audit_logs_session 
    ON agent_audit_logs(session_id) 
    WHERE session_id IS NOT NULL;

CREATE INDEX idx_agent_audit_logs_correlation 
    ON agent_audit_logs(correlation_id);

CREATE INDEX idx_agent_audit_logs_action_type 
    ON agent_audit_logs(tenant_id, action_type, created_at DESC);

CREATE INDEX idx_agent_audit_logs_user 
    ON agent_audit_logs(tenant_id, user_id, created_at DESC);

-- Partial index for escalations (commonly queried)
CREATE INDEX idx_agent_audit_logs_escalations 
    ON agent_audit_logs(tenant_id, created_at DESC) 
    WHERE escalation_triggered = TRUE;

-- Comments for documentation
COMMENT ON TABLE agent_audit_logs IS 'Audit trail for all AI agent actions and decisions';
COMMENT ON COLUMN agent_audit_logs.request_payload IS 'Sanitized request data - must not contain PII like patient names, phone numbers';
COMMENT ON COLUMN agent_audit_logs.correlation_id IS 'Unique trace ID for end-to-end request tracking';
