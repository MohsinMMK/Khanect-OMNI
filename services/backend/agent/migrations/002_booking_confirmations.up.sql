CREATE TABLE agent_booking_confirmations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    token TEXT NOT NULL UNIQUE,
    tenant_id UUID NOT NULL,
    user_id TEXT NOT NULL,
    action VARCHAR(16) NOT NULL
        CHECK (action IN ('create', 'reschedule')),
    appointment_id TEXT,
    payload JSONB NOT NULL DEFAULT '{}',
    status VARCHAR(16) NOT NULL
        CHECK (status IN ('pending', 'confirmed', 'cancelled', 'expired')),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    resolved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_agent_booking_confirmations_tenant_token
    ON agent_booking_confirmations (tenant_id, token);

CREATE INDEX idx_agent_booking_confirmations_tenant_status
    ON agent_booking_confirmations (tenant_id, status, expires_at DESC);

ALTER TABLE agent_booking_confirmations ENABLE ROW LEVEL SECURITY;

CREATE POLICY agent_booking_confirmations_tenant_isolation ON agent_booking_confirmations
    USING (tenant_id = current_setting('app.current_tenant')::UUID);
