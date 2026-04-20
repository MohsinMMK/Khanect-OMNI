-- Analytics cache table for computed forecasts and reports
CREATE TABLE analytics_cache (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    cache_type VARCHAR(64) NOT NULL, -- 'bed_occupancy_forecast', 'revenue_leakage', 'voice_escalations'
    data_json JSONB NOT NULL,
    computed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for efficient cache lookups
CREATE INDEX idx_analytics_cache_tenant_type ON analytics_cache(tenant_id, cache_type);
CREATE INDEX idx_analytics_cache_expires ON analytics_cache(expires_at);

-- Enable RLS
ALTER TABLE analytics_cache ENABLE ROW LEVEL SECURITY;

-- RLS policy: tenants can only access their own cached analytics
CREATE POLICY tenant_analytics_cache_isolation ON analytics_cache
    USING (tenant_id = current_setting('app.current_tenant')::UUID);
