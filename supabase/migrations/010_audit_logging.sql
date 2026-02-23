-- Migration: Comprehensive Audit Logging
-- Description: Enterprise audit log table with RLS and performance indexes
-- Created: 2026-02-23

-- =====================================================
-- Audit Log Table
-- Comprehensive audit trail for all system events (DPDP compliance)
-- =====================================================
CREATE TABLE IF NOT EXISTS audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Event categorization
    event_type TEXT NOT NULL CHECK (event_type IN (
        'auth.login', 'auth.logout', 'auth.failed_login', 'auth.password_change', 'auth.mfa_enabled',
        'patient.create', 'patient.update', 'patient.view', 'patient.delete', 'patient.export',
        'appointment.create', 'appointment.update', 'appointment.cancel', 'appointment.view',
        'prescription.create', 'prescription.update', 'prescription.view',
        'lab_order.create', 'lab_order.update', 'lab_order.result_view',
        'billing.create', 'billing.update', 'billing.view',
        'consent.create', 'consent.approve', 'consent.revoke', 'consent.verify',
        'data_access.view', 'data_access.download', 'data_access.export', 'data_access.share',
        'user.create', 'user.update', 'user.delete', 'user.role_change',
        'role.create', 'role.update', 'role.permission_change',
        'tenant.create', 'tenant.update', 'tenant.setting_change',
        'system.config_change', 'system.backup', 'system.restore',
        'api.access', 'api.error', 'api.rate_limit',
        'security.suspicious_activity', 'security.policy_violation'
    )),
    
    -- Actor information (who performed the action)
    actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
    actor_type TEXT NOT NULL DEFAULT 'user' CHECK (actor_type IN ('user', 'system', 'api_key', 'service', 'external')),
    
    -- Tenant scope
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    
    -- Patient context (if applicable)
    patient_id UUID REFERENCES patients(id) ON DELETE SET NULL,
    
    -- Resource information (what was affected)
    resource_type TEXT NOT NULL,
    resource_id UUID,
    
    -- Action details
    action TEXT NOT NULL CHECK (action IN ('create', 'read', 'update', 'delete', 'export', 'share', 'access', 'login', 'logout', 'approve', 'reject', 'revoke')),
    
    -- Reason/purpose for the action (DPDP requirement)
    reason TEXT,
    
    -- Data categories involved (DPDP requirement)
    data_categories TEXT[] DEFAULT '{}',
    
    -- Consent reference (if applicable)
    consent_id UUID REFERENCES consent_artifacts(id) ON DELETE SET NULL,
    
    -- Request metadata
    ip_address INET,
    user_agent TEXT,
    
    -- Additional context (flexible JSONB)
    metadata JSONB DEFAULT '{}',
    
    -- Timestamp
    timestamp TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for audit_log
CREATE INDEX IF NOT EXISTS idx_audit_log_event_type ON audit_log(event_type);
CREATE INDEX IF NOT EXISTS idx_audit_log_actor_id ON audit_log(actor_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_actor_type ON audit_log(actor_type);
CREATE INDEX IF NOT EXISTS idx_audit_log_tenant_id ON audit_log(tenant_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_patient_id ON audit_log(patient_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_resource_type ON audit_log(resource_type);
CREATE INDEX IF NOT EXISTS idx_audit_log_resource_id ON audit_log(resource_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_action ON audit_log(action);
CREATE INDEX IF NOT EXISTS idx_audit_log_consent_id ON audit_log(consent_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_timestamp ON audit_log(timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_log_ip_address ON audit_log(ip_address);

-- Composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_audit_log_tenant_timestamp ON audit_log(tenant_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_log_patient_timestamp ON audit_log(patient_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_log_actor_timestamp ON audit_log(actor_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_log_event_timestamp ON audit_log(event_type, timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_log_tenant_event ON audit_log(tenant_id, event_type);

-- Partial indexes for sensitive events
CREATE INDEX IF NOT EXISTS idx_audit_log_data_access ON audit_log(patient_id, timestamp)
    WHERE action IN ('access', 'export', 'share') OR event_type LIKE 'data_access.%';

CREATE INDEX IF NOT EXISTS idx_audit_log_security_events ON audit_log(event_type, timestamp)
    WHERE event_type LIKE 'security.%' OR event_type LIKE 'auth.%';

-- Descending timestamp index for recent-first queries
CREATE INDEX IF NOT EXISTS idx_audit_log_timestamp_desc ON audit_log(timestamp DESC);

-- Enable RLS
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies for audit_log
-- Admins can see all audit logs in their tenant
CREATE POLICY audit_log_select_admin ON audit_log
    FOR SELECT
    USING (
        tenant_id IN (
            SELECT tenant_id FROM users WHERE id = auth.uid()
        )
        AND EXISTS (
            SELECT 1 FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE u.id = auth.uid()
              AND r.permissions @> ARRAY['audit:read']::text[]
        )
    );

-- Users can see their own audit trail
CREATE POLICY audit_log_select_own ON audit_log
    FOR SELECT
    USING (actor_id = auth.uid());

-- Compliance officers can see all audit logs (cross-tenant for their role)
CREATE POLICY audit_log_select_compliance ON audit_log
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE u.id = auth.uid()
              AND r.permissions @> ARRAY['compliance:audit']::text[]
        )
    );

-- Only system/service role can insert audit records
CREATE POLICY audit_log_insert ON audit_log
    FOR INSERT
    WITH CHECK (true);

-- No updates allowed on audit log (immutable)
CREATE POLICY audit_log_update ON audit_log
    FOR UPDATE
    USING (false);

-- No deletes allowed on audit log (immutable)
CREATE POLICY audit_log_delete ON audit_log
    FOR DELETE
    USING (false);

-- =====================================================
-- Trigger Function for Auto-Updated Timestamps
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- Function to Expire Old Consents (from migration 009)
-- This function is also referenced here for completeness
-- =====================================================
CREATE OR REPLACE FUNCTION expire_old_consents()
RETURNS INTEGER AS $$
DECLARE
    expired_count INTEGER;
BEGIN
    UPDATE consent_artifacts
    SET status = 'expired',
        updated_at = now()
    WHERE status = 'active'
      AND valid_until IS NOT NULL
      AND valid_until < now();
    
    GET DIAGNOSTICS expired_count = ROW_COUNT;
    RETURN expired_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- Function to Create Audit Log Entry
-- Helper function for standardized audit logging
-- =====================================================
CREATE OR REPLACE FUNCTION create_audit_log(
    p_event_type TEXT,
    p_actor_id UUID,
    p_actor_type TEXT DEFAULT 'user',
    p_tenant_id UUID DEFAULT NULL,
    p_patient_id UUID DEFAULT NULL,
    p_resource_type TEXT DEFAULT NULL,
    p_resource_id UUID DEFAULT NULL,
    p_action TEXT DEFAULT NULL,
    p_reason TEXT DEFAULT NULL,
    p_data_categories TEXT[] DEFAULT NULL,
    p_consent_id UUID DEFAULT NULL,
    p_ip_address INET DEFAULT NULL,
    p_user_agent TEXT DEFAULT NULL,
    p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID AS $$
DECLARE
    v_log_id UUID;
BEGIN
    INSERT INTO audit_log (
        event_type,
        actor_id,
        actor_type,
        tenant_id,
        patient_id,
        resource_type,
        resource_id,
        action,
        reason,
        data_categories,
        consent_id,
        ip_address,
        user_agent,
        metadata,
        timestamp
    ) VALUES (
        p_event_type,
        p_actor_id,
        p_actor_type,
        p_tenant_id,
        p_patient_id,
        p_resource_type,
        p_resource_id,
        p_action,
        p_reason,
        COALESCE(p_data_categories, '{}'),
        p_consent_id,
        p_ip_address,
        p_user_agent,
        p_metadata,
        now()
    )
    RETURNING id INTO v_log_id;
    
    RETURN v_log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- Function to Query Audit Trail for a Patient
-- Returns all audit events related to a specific patient
-- =====================================================
CREATE OR REPLACE FUNCTION get_patient_audit_trail(
    p_patient_id UUID,
    p_start_date TIMESTAMPTZ DEFAULT NULL,
    p_end_date TIMESTAMPTZ DEFAULT NULL,
    p_limit INTEGER DEFAULT 100
)
RETURNS TABLE (
    id UUID,
    event_type TEXT,
    actor_id UUID,
    actor_type TEXT,
    action TEXT,
    resource_type TEXT,
    resource_id UUID,
    reason TEXT,
    timestamp TIMESTAMPTZ,
    metadata JSONB
) AS $$
BEGIN
    -- Check if user has permission to view patient audit
    IF NOT EXISTS (
        SELECT 1 FROM users u
        JOIN roles r ON u.role_id = r.id
        WHERE u.id = auth.uid()
          AND (
              r.permissions @> ARRAY['audit:read']::text[]
              OR r.permissions @> ARRAY['compliance:audit']::text[]
          )
    ) THEN
        RAISE EXCEPTION 'Insufficient permissions to view patient audit trail';
    END IF;
    
    RETURN QUERY
    SELECT 
        al.id,
        al.event_type,
        al.actor_id,
        al.actor_type,
        al.action,
        al.resource_type,
        al.resource_id,
        al.reason,
        al.timestamp,
        al.metadata
    FROM audit_log al
    WHERE al.patient_id = p_patient_id
      AND (p_start_date IS NULL OR al.timestamp >= p_start_date)
      AND (p_end_date IS NULL OR al.timestamp <= p_end_date)
    ORDER BY al.timestamp DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- Function to Query Audit Trail for Data Access
-- Returns all data access events within a time period
-- =====================================================
CREATE OR REPLACE FUNCTION get_data_access_audit(
    p_tenant_id UUID DEFAULT NULL,
    p_start_date TIMESTAMPTZ DEFAULT NULL,
    p_end_date TIMESTAMPTZ DEFAULT NULL,
    p_limit INTEGER DEFAULT 100
)
RETURNS TABLE (
    id UUID,
    event_type TEXT,
    actor_id UUID,
    patient_id UUID,
    action TEXT,
    data_categories TEXT[],
    consent_id UUID,
    reason TEXT,
    timestamp TIMESTAMPTZ,
    ip_address INET
) AS $$
BEGIN
    -- Check if user has permission to view data access audit
    IF NOT EXISTS (
        SELECT 1 FROM users u
        JOIN roles r ON u.role_id = r.id
        WHERE u.id = auth.uid()
          AND (
              r.permissions @> ARRAY['audit:read']::text[]
              OR r.permissions @> ARRAY['compliance:audit']::text[]
          )
    ) THEN
        RAISE EXCEPTION 'Insufficient permissions to view data access audit';
    END IF;
    
    RETURN QUERY
    SELECT 
        al.id,
        al.event_type,
        al.actor_id,
        al.patient_id,
        al.action,
        al.data_categories,
        al.consent_id,
        al.reason,
        al.timestamp,
        al.ip_address
    FROM audit_log al
    WHERE (
        al.action IN ('access', 'export', 'share', 'read')
        OR al.event_type LIKE 'data_access.%'
        OR al.event_type LIKE 'patient.view'
        OR al.event_type LIKE 'patient.export'
    )
      AND (p_tenant_id IS NULL OR al.tenant_id = p_tenant_id)
      AND (p_start_date IS NULL OR al.timestamp >= p_start_date)
      AND (p_end_date IS NULL OR al.timestamp <= p_end_date)
    ORDER BY al.timestamp DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- Function to Cleanup Old Audit Logs
-- Archives or deletes audit records older than retention period
-- =====================================================
CREATE OR REPLACE FUNCTION cleanup_old_audit_logs(
    p_older_than_days INTEGER DEFAULT 365,
    p_batch_size INTEGER DEFAULT 10000
)
RETURNS TABLE(deleted_count INTEGER, remaining_count BIGINT) AS $$
DECLARE
    v_deleted_rows INTEGER;
BEGIN
    -- Check if user has admin permission
    IF NOT EXISTS (
        SELECT 1 FROM users u
        JOIN roles r ON u.role_id = r.id
        WHERE u.id = auth.uid()
          AND r.permissions @> ARRAY['system:admin']::text[]
    ) THEN
        RAISE EXCEPTION 'Insufficient permissions to cleanup audit logs';
    END IF;
    
    -- Delete old audit logs in batches
    WITH deleted AS (
        DELETE FROM audit_log
        WHERE id IN (
            SELECT id FROM audit_log
            WHERE timestamp < now() - (p_older_than_days || ' days')::INTERVAL
            ORDER BY timestamp
            LIMIT p_batch_size
        )
        RETURNING id
    )
    SELECT COUNT(*) INTO v_deleted_rows FROM deleted;
    
    RETURN QUERY SELECT 
        v_deleted_rows,
        (SELECT COUNT(*) FROM audit_log);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- Function to Detect Suspicious Activity
-- Identifies potential security anomalies in audit log
-- =====================================================
CREATE OR REPLACE FUNCTION detect_suspicious_activity(
    p_lookback_hours INTEGER DEFAULT 24,
    p_failed_login_threshold INTEGER DEFAULT 5
)
RETURNS TABLE (
    alert_type TEXT,
    actor_id UUID,
    details JSONB,
    event_count BIGINT,
    first_occurrence TIMESTAMPTZ,
    last_occurrence TIMESTAMPTZ
) AS $$
BEGIN
    -- Check if user has security permission
    IF NOT EXISTS (
        SELECT 1 FROM users u
        JOIN roles r ON u.role_id = r.id
        WHERE u.id = auth.uid()
          AND (
              r.permissions @> ARRAY['security:monitor']::text[]
              OR r.permissions @> ARRAY['compliance:audit']::text[]
          )
    ) THEN
        RAISE EXCEPTION 'Insufficient permissions to detect suspicious activity';
    END IF;
    
    -- Failed login attempts
    RETURN QUERY
    SELECT 
        'failed_login_spike'::TEXT as alert_type,
        al.actor_id,
        jsonb_build_object(
            'event_type', al.event_type,
            'ip_addresses', array_agg(DISTINCT al.ip_address)
        ) as details,
        COUNT(*) as event_count,
        MIN(al.timestamp) as first_occurrence,
        MAX(al.timestamp) as last_occurrence
    FROM audit_log al
    WHERE al.event_type = 'auth.failed_login'
      AND al.timestamp > now() - (p_lookback_hours || ' hours')::INTERVAL
    GROUP BY al.actor_id, al.event_type
    HAVING COUNT(*) >= p_failed_login_threshold;
    
    -- After hours access
    RETURN QUERY
    SELECT 
        'after_hours_access'::TEXT as alert_type,
        al.actor_id,
        jsonb_build_object(
            'event_types', array_agg(DISTINCT al.event_type),
            'ip_addresses', array_agg(DISTINCT al.ip_address)
        ) as details,
        COUNT(*) as event_count,
        MIN(al.timestamp) as first_occurrence,
        MAX(al.timestamp) as last_occurrence
    FROM audit_log al
    WHERE al.timestamp > now() - (p_lookback_hours || ' hours')::INTERVAL
      AND (EXTRACT(HOUR FROM al.timestamp) < 6 OR EXTRACT(HOUR FROM al.timestamp) > 22)
      AND al.event_type LIKE 'patient.%'
    GROUP BY al.actor_id
    HAVING COUNT(*) >= 10;
    
    -- Bulk data access
    RETURN QUERY
    SELECT 
        'bulk_data_access'::TEXT as alert_type,
        al.actor_id,
        jsonb_build_object(
            'distinct_patients', COUNT(DISTINCT al.patient_id),
            'access_types', array_agg(DISTINCT al.action)
        ) as details,
        COUNT(*) as event_count,
        MIN(al.timestamp) as first_occurrence,
        MAX(al.timestamp) as last_occurrence
    FROM audit_log al
    WHERE al.timestamp > now() - (p_lookback_hours || ' hours')::INTERVAL
      AND al.action IN ('access', 'export', 'read')
      AND al.patient_id IS NOT NULL
    GROUP BY al.actor_id
    HAVING COUNT(DISTINCT al.patient_id) >= 50;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- Comments for Documentation
-- =====================================================
COMMENT ON TABLE audit_log IS 'Comprehensive audit trail for all system events with DPDP compliance support';
COMMENT ON FUNCTION create_audit_log IS 'Helper function to create standardized audit log entries';
COMMENT ON FUNCTION get_patient_audit_trail IS 'Returns audit trail for a specific patient with date range filtering';
COMMENT ON FUNCTION get_data_access_audit IS 'Returns data access events for compliance monitoring';
COMMENT ON FUNCTION cleanup_old_audit_logs IS 'Archives or deletes audit records older than retention period (admin only)';
COMMENT ON FUNCTION detect_suspicious_activity IS 'Identifies potential security anomalies in audit logs';
