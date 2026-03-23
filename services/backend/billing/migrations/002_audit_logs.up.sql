-- Migration: Billing Audit Logs
-- Created: 2026-03-24
-- Description: Audit trail for billing operations (invoices, payments, claims)

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    user_id UUID,                                   -- User who performed the action
    action VARCHAR(64) NOT NULL,                    -- e.g., 'INVOICE_CREATED', 'PAYMENT_RECORDED'
    resource_type VARCHAR(32) NOT NULL,             -- 'invoice', 'payment', 'insurance_claim'
    resource_id UUID NOT NULL,                      -- ID of the affected resource
    old_values JSONB,                               -- Previous state (for updates/deletes)
    new_values JSONB,                               -- New state (for creates/updates)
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

-- Comments for documentation
COMMENT ON TABLE audit_logs IS 'Audit trail for all billing operations (DPDP Act 2023 compliant)';
COMMENT ON COLUMN audit_logs.old_values IS 'Previous state of the resource (for updates and deletes)';
COMMENT ON COLUMN audit_logs.new_values IS 'New state of the resource (for creates and updates)';
COMMENT ON COLUMN audit_logs.changes IS 'Diff of only changed fields for update operations';
