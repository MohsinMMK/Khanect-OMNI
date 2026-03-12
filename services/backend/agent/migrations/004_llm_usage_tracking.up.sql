-- Migration: LLM Usage Tracking
-- Created: 2026-03-12
-- Description: Cost tracking and usage metrics for LLM providers

CREATE TABLE IF NOT EXISTS llm_usage_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    session_id UUID,                              -- Voice/chat session ID
    user_id UUID,                                 -- User who made the request
    
    -- Provider and model info
    provider VARCHAR(32) NOT NULL,                -- 'gemini', 'sarvam', 'openai', etc.
    model VARCHAR(64) NOT NULL,                   -- Specific model: 'gemini-2.0-flash', 'saaras:v3', etc.
    feature VARCHAR(32) NOT NULL,                 -- 'chat', 'stt', 'tts', 'summarization'
    
    -- Token counts (varies by provider)
    tokens_input INTEGER NOT NULL DEFAULT 0,      -- Input/prompt tokens
    tokens_output INTEGER NOT NULL DEFAULT 0,     -- Output/completion tokens
    tokens_total INTEGER GENERATED ALWAYS AS (tokens_input + tokens_output) STORED,
    
    -- Audio metrics (for STT/TTS)
    audio_duration_seconds INTEGER,               -- Audio duration for voice interactions
    audio_format VARCHAR(16),                     -- 'opus', 'wav', 'pcm', etc.
    
    -- Cost tracking
    cost_per_1m_input DECIMAL(10,6),              -- Cost per 1M input tokens (at time of request)
    cost_per_1m_output DECIMAL(10,6),             -- Cost per 1M output tokens (at time of request)
    cost_total_cents DECIMAL(10,4),               -- Calculated total cost in cents
    
    -- Usage context
    agent_name VARCHAR(64),                       -- Which agent made the request
    action_type VARCHAR(64),                      -- Type of action
    correlation_id VARCHAR(64) NOT NULL,          -- For tracing
    
    -- Performance metrics
    latency_ms INTEGER,                           -- Total latency
    cache_hit BOOLEAN DEFAULT FALSE,              -- Whether response was cached
    
    -- Timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), -- When record was created
    
    -- Constraints
    CONSTRAINT chk_tokens_non_negative CHECK (tokens_input >= 0 AND tokens_output >= 0),
    CONSTRAINT chk_cost_non_negative CHECK (cost_total_cents IS NULL OR cost_total_cents >= 0)
);

-- Indexes for cost aggregation queries
CREATE INDEX idx_llm_usage_tenant_created 
    ON llm_usage_records(tenant_id, created_at DESC);

CREATE INDEX idx_llm_usage_tenant_provider 
    ON llm_usage_records(tenant_id, provider, created_at DESC);

CREATE INDEX idx_llm_usage_session 
    ON llm_usage_records(session_id) 
    WHERE session_id IS NOT NULL;

CREATE INDEX idx_llm_usage_correlation 
    ON llm_usage_records(correlation_id);

-- Index for cost analysis by feature
CREATE INDEX idx_llm_usage_feature 
    ON llm_usage_records(tenant_id, feature, created_at DESC);

-- Partial index for uncached requests (cost optimization analysis)
CREATE INDEX idx_llm_usage_uncached 
    ON llm_usage_records(tenant_id, provider, created_at DESC) 
    WHERE cache_hit = FALSE;

-- Materialized view for daily usage summaries (updated periodically)
CREATE MATERIALIZED VIEW IF NOT EXISTS llm_usage_daily_summary AS
SELECT 
    tenant_id,
    provider,
    feature,
    DATE(created_at) as usage_date,
    COUNT(*) as request_count,
    SUM(tokens_input) as total_tokens_input,
    SUM(tokens_output) as total_tokens_output,
    SUM(tokens_total) as total_tokens,
    SUM(cost_total_cents) as total_cost_cents,
    AVG(latency_ms)::INTEGER as avg_latency_ms,
    SUM(audio_duration_seconds) as total_audio_seconds
FROM llm_usage_records
GROUP BY tenant_id, provider, feature, DATE(created_at);

-- Index on materialized view
CREATE UNIQUE INDEX idx_llm_usage_daily_summary_unique 
    ON llm_usage_daily_summary(tenant_id, provider, feature, usage_date);

-- Comments
COMMENT ON TABLE llm_usage_records IS 'Per-request LLM usage and cost tracking';
COMMENT ON COLUMN llm_usage_records.cost_total_cents IS 'Actual cost in cents - calculated at request time based on current pricing';
COMMENT ON MATERIALIZED VIEW llm_usage_daily_summary IS 'Daily aggregated usage metrics for reporting - refresh periodically';
