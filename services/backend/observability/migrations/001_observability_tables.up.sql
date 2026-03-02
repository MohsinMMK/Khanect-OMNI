-- Audit logs (legacy table)
CREATE TABLE audit_logs (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id            UUID,
    actor_id             UUID,
    actor_role           TEXT,
    actor_is_super_admin BOOLEAN NOT NULL DEFAULT FALSE,
    action               TEXT NOT NULL,
    resource             TEXT NOT NULL,
    resource_id          TEXT,
    metadata             JSONB NOT NULL DEFAULT '{}'::jsonb,
    outcome              TEXT NOT NULL CHECK (outcome IN ('success', 'denied', 'failure')),
    created_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_logs_tenant_id ON audit_logs(tenant_id);
CREATE INDEX idx_audit_logs_actor_id ON audit_logs(actor_id);
CREATE INDEX idx_audit_logs_action_resource ON audit_logs(action, resource);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY audit_logs_tenant_isolation ON audit_logs
    USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Audit log (DPDP-compliant table)
CREATE TABLE audit_log (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type      TEXT NOT NULL,
    actor_id        UUID,
    actor_type      TEXT NOT NULL DEFAULT 'user',
    tenant_id       UUID,
    patient_id      UUID,
    resource_type   TEXT NOT NULL,
    resource_id     UUID,
    action          TEXT NOT NULL,
    reason          TEXT,
    data_categories TEXT[] DEFAULT '{}',
    ip_address      INET,
    user_agent      TEXT,
    metadata        JSONB DEFAULT '{}',
    timestamp       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_log_tenant_id ON audit_log(tenant_id);
CREATE INDEX idx_audit_log_actor_id ON audit_log(actor_id);
CREATE INDEX idx_audit_log_timestamp ON audit_log(timestamp);
CREATE INDEX idx_audit_log_tenant_timestamp ON audit_log(tenant_id, timestamp);

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY audit_log_tenant_isolation ON audit_log
    USING (tenant_id = current_setting('app.current_tenant')::UUID);

CREATE POLICY audit_log_insert ON audit_log
    FOR INSERT WITH CHECK (true);

CREATE POLICY audit_log_no_update ON audit_log
    FOR UPDATE USING (false);

CREATE POLICY audit_log_no_delete ON audit_log
    FOR DELETE USING (false);
