-- Security events tracking table
-- Note: Supabase-specific service_role hardening policies are not applicable
-- to Encore. RLS is handled per-service in their own migrations.
CREATE TABLE IF NOT EXISTS security_events (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id  UUID NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    actor_id   UUID,
    ip_address INET,
    details    JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_security_events_tenant ON security_events(tenant_id);
CREATE INDEX idx_security_events_type ON security_events(event_type);

ALTER TABLE security_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY security_events_tenant_isolation ON security_events
    USING (tenant_id = current_setting('app.current_tenant')::UUID);
