-- Migration: Patients Audit Logs
-- Created: 2026-03-24
-- Description: Audit trail for patient operations (PHI access tracking)

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    user_id UUID,                                   -- User who performed the action
    action VARCHAR(64) NOT NULL,                    -- e.g., 'PATIENT_CREATED', 'PATIENT_READ', 'PATIENT_UPDATED'
    resource_type VARCHAR(32) NOT NULL,             -- 'patient'
    resource_id UUID NOT NULL,                      -- ID of the affected resource
    old_values JSONB,                               -- Previous state (for updates/deletes) - encrypted for PHI
    new_values JSONB,                               -- New state (for creates/updates) - encrypted for PHI
    changes JSONB,                                  -- Only the changed fields
    ip_address INET,                                -- Client IP address
    user_agent TEXT,                                -- Client user agent
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for common query patterns
CREATE INDEX idx_audit_logs_tenant_created 
    ON audit_logs(tenant_id, created_at DESC);

CREATE INDEX idx_audit_logs_resource 
    ON audit_logs(tenant_id, resource_type, resource_id);

CREATE INDEX idx_audit_logs_action 
    ON audit_logs(tenant_id, action, created_at DESC);

CREATE INDEX idx_audit_logs_user 
    ON audit_logs(tenant_id, user_id, created_at DESC);

-- Partial index for PHI access logging (important for compliance)
CREATE INDEX idx_audit_logs_phi_access 
    ON audit_logs(tenant_id, resource_id, created_at DESC)
    WHERE action LIKE '%_READ' OR action LIKE '%_ACCESSED';

-- Comments for documentation
COMMENT ON TABLE audit_logs IS 'Audit trail for all patient operations including PHI access (DPDP Act 2023 compliant)';
COMMENT ON COLUMN audit_logs.old_values IS 'Previous state - contains PHI, encrypted at rest';
COMMENT ON COLUMN audit_logs.new_values IS 'New state - contains PHI, encrypted at rest';
COMMENT ON COLUMN audit_logs.changes IS 'Diff of only changed fields for update operations';
