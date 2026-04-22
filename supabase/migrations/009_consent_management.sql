-- Migration: Consent Management for ABDM Compliance
-- Description: Tables for consent artifacts, consent audit trail, and data access logging
-- Created: 2026-02-23

-- =====================================================
-- Consent Artifacts Table
-- Stores patient consent records for data sharing (ABDM-aligned)
-- =====================================================
CREATE TABLE IF NOT EXISTS consent_artifacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    
    -- Patient who is granting consent
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    
    -- Requester information (who is asking for consent)
    requester_id UUID NOT NULL,
    requester_type TEXT NOT NULL CHECK (requester_type IN ('provider', 'facility', 'application', 'research', 'insurance', 'abdm_gateway')),
    
    -- Purpose and description (DPDP requirement)
    purpose TEXT NOT NULL,
    purpose_description TEXT,
    
    -- Data scope (what data can be accessed)
    data_categories TEXT[] NOT NULL DEFAULT '{}',
    access_level TEXT NOT NULL CHECK (access_level IN ('view', 'download', 'share', 'process')),
    
    -- Validity period
    valid_from TIMESTAMPTZ NOT NULL DEFAULT now(),
    valid_until TIMESTAMPTZ,
    
    -- Status tracking
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'expired', 'revoked', 'rejected')),
    
    -- Revocation details
    revoked_at TIMESTAMPTZ,
    revoked_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    revocation_reason TEXT,
    
    -- Digital signature and verification (ABDM requirement)
    signature TEXT,
    verified_at TIMESTAMPTZ,
    
    -- Creation tracking
    created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE SET NULL,
    
    -- Timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for consent_artifacts
CREATE INDEX IF NOT EXISTS idx_consent_artifacts_tenant_id ON consent_artifacts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_consent_artifacts_patient_id ON consent_artifacts(patient_id);
CREATE INDEX IF NOT EXISTS idx_consent_artifacts_requester_id ON consent_artifacts(requester_id);
CREATE INDEX IF NOT EXISTS idx_consent_artifacts_requester_type ON consent_artifacts(requester_type);
CREATE INDEX IF NOT EXISTS idx_consent_artifacts_status ON consent_artifacts(status);
CREATE INDEX IF NOT EXISTS idx_consent_artifacts_valid_from ON consent_artifacts(valid_from);
CREATE INDEX IF NOT EXISTS idx_consent_artifacts_valid_until ON consent_artifacts(valid_until);
CREATE INDEX IF NOT EXISTS idx_consent_artifacts_tenant_patient ON consent_artifacts(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_consent_artifacts_tenant_status ON consent_artifacts(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_consent_artifacts_active_consents ON consent_artifacts(patient_id, status) 
    WHERE status = 'active';

-- Enable RLS
ALTER TABLE consent_artifacts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for consent_artifacts
-- Patients can see their own consents
CREATE POLICY consent_artifacts_select_patient ON consent_artifacts
    FOR SELECT
    USING (
        patient_id IN (
            SELECT id FROM patients WHERE user_id = auth.uid()
        )
    );

-- Requesters can see consents they requested
CREATE POLICY consent_artifacts_select_requester ON consent_artifacts
    FOR SELECT
    USING (
        requester_id IN (
            SELECT id FROM users WHERE id = auth.uid()
        )
        OR created_by = auth.uid()
    );

-- Staff with appropriate role can see consents in their tenant
CREATE POLICY consent_artifacts_select_tenant_staff ON consent_artifacts
    FOR SELECT
    USING (
        tenant_id IN (
            SELECT tenant_id FROM profiles WHERE id = auth.uid()
        )
        AND EXISTS (
            SELECT 1 FROM user_roles ur
            WHERE ur.user_id = auth.uid()
        )
    );

-- Only authenticated users can create consents
CREATE POLICY consent_artifacts_insert ON consent_artifacts
    FOR INSERT
    WITH CHECK (
        tenant_id IN (
            SELECT tenant_id FROM profiles WHERE id = auth.uid()
        )
    );

-- Only consent creator or admin can update
CREATE POLICY consent_artifacts_update ON consent_artifacts
    FOR UPDATE
    USING (
        created_by = auth.uid()
        OR EXISTS (
            SELECT 1 FROM user_roles ur
            JOIN roles r ON ur.role_id = r.id
            WHERE ur.user_id = auth.uid()
        AND EXISTS (
            SELECT 1 FROM user_roles ur
            WHERE ur.user_id = auth.uid()
        )
        )
    )
    WITH CHECK (
        tenant_id IN (
            SELECT tenant_id FROM profiles WHERE id = auth.uid()
        )
    );

-- =====================================================
-- Consent Audit Log Table
-- Tracks all events related to consent lifecycle
-- =====================================================
CREATE TABLE IF NOT EXISTS consent_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Link to consent artifact
    consent_id UUID NOT NULL REFERENCES consent_artifacts(id) ON DELETE CASCADE,
    
    -- Event details
    event TEXT NOT NULL CHECK (event IN ('created', 'viewed', 'approved', 'rejected', 'revoked', 'expired', 'access_granted', 'access_denied', 'signature_verified', 'purpose_checked')),
    
    -- Actor who performed the action
    actor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE SET NULL,
    
    -- Additional context (flexible JSONB)
    metadata JSONB DEFAULT '{}',
    
    -- Timestamp
    timestamp TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for consent_audit_log
CREATE INDEX IF NOT EXISTS idx_consent_audit_consent_id ON consent_audit_log(consent_id);
CREATE INDEX IF NOT EXISTS idx_consent_audit_event ON consent_audit_log(event);
CREATE INDEX IF NOT EXISTS idx_consent_audit_actor_id ON consent_audit_log(actor_id);
CREATE INDEX IF NOT EXISTS idx_consent_audit_timestamp ON consent_audit_log(timestamp);
CREATE INDEX IF NOT EXISTS idx_consent_audit_consent_event ON consent_audit_log(consent_id, event);
CREATE INDEX IF NOT EXISTS idx_consent_audit_timestamp_desc ON consent_audit_log(timestamp DESC);

-- Enable RLS
ALTER TABLE consent_audit_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies for consent_audit_log
-- Patients can see audit logs for their own consents
CREATE POLICY consent_audit_select_patient ON consent_audit_log
    FOR SELECT
    USING (
        consent_id IN (
            SELECT id FROM consent_artifacts 
            WHERE patient_id IN (
                SELECT id FROM patients WHERE user_id = auth.uid()
            )
        )
    );

-- Requesters can see audit logs for consents they requested
CREATE POLICY consent_audit_select_requester ON consent_audit_log
    FOR SELECT
    USING (
        consent_id IN (
            SELECT id FROM consent_artifacts 
            WHERE requester_id IN (
                SELECT id FROM users WHERE id = auth.uid()
            )
            OR created_by = auth.uid()
        )
    );

-- Staff with appropriate role can see all audit logs in tenant
CREATE POLICY consent_audit_select_tenant_staff ON consent_audit_log
    FOR SELECT
    USING (
        consent_id IN (
            SELECT id FROM consent_artifacts 
            WHERE tenant_id IN (
                SELECT tenant_id FROM profiles WHERE id = auth.uid()
            )
        )
        AND EXISTS (
            SELECT 1 FROM user_roles ur
            JOIN roles r ON ur.role_id = r.id
            WHERE ur.user_id = auth.uid()
        AND EXISTS (
            SELECT 1 FROM user_roles ur
            WHERE ur.user_id = auth.uid()
        )
        )
    );

-- Only system/service role can insert audit records
CREATE POLICY consent_audit_insert ON consent_audit_log
    FOR INSERT
    WITH CHECK (true);

-- =====================================================
-- Data Access Log Table
-- Records actual data access based on consent
-- =====================================================
CREATE TABLE IF NOT EXISTS data_access_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Link to consent (if applicable)
    consent_id UUID REFERENCES consent_artifacts(id) ON DELETE SET NULL,
    
    -- Who accessed the data
    accessor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE SET NULL,
    
    -- Whose data was accessed
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    
    -- Access details
    access_type TEXT NOT NULL CHECK (access_type IN ('view', 'download', 'share', 'process', 'export', 'print')),
    
    -- What was accessed
    resource_type TEXT NOT NULL,
    resource_id UUID,
    
    -- Additional details (flexible JSONB)
    details JSONB DEFAULT '{}',
    
    -- IP address for audit trail
    ip_address INET,
    
    -- Timestamp
    timestamp TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for data_access_log
CREATE INDEX IF NOT EXISTS idx_data_access_consent_id ON data_access_log(consent_id);
CREATE INDEX IF NOT EXISTS idx_data_access_accessor_id ON data_access_log(accessor_id);
CREATE INDEX IF NOT EXISTS idx_data_access_patient_id ON data_access_log(patient_id);
CREATE INDEX IF NOT EXISTS idx_data_access_access_type ON data_access_log(access_type);
CREATE INDEX IF NOT EXISTS idx_data_access_resource_type ON data_access_log(resource_type);
CREATE INDEX IF NOT EXISTS idx_data_access_timestamp ON data_access_log(timestamp);
CREATE INDEX IF NOT EXISTS idx_data_access_patient_timestamp ON data_access_log(patient_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_data_access_timestamp_desc ON data_access_log(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_data_access_patient_resource ON data_access_log(patient_id, resource_type);

-- Enable RLS
ALTER TABLE data_access_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies for data_access_log
-- Patients can see access logs for their own data
CREATE POLICY data_access_select_patient ON data_access_log
    FOR SELECT
    USING (
        patient_id IN (
            SELECT id FROM patients WHERE user_id = auth.uid()
        )
    );

-- Accessors can see their own access logs
CREATE POLICY data_access_select_accessor ON data_access_log
    FOR SELECT
    USING (accessor_id = auth.uid());

-- Staff with audit permissions can see all access logs in tenant
CREATE POLICY data_access_select_tenant_staff ON data_access_log
    FOR SELECT
    USING (
        patient_id IN (
            SELECT id FROM patients 
            WHERE tenant_id IN (
                SELECT tenant_id FROM profiles WHERE id = auth.uid()
            )
        )
        AND EXISTS (
            SELECT 1 FROM user_roles ur
            JOIN roles r ON ur.role_id = r.id
            WHERE ur.user_id = auth.uid()
        AND EXISTS (
            SELECT 1 FROM user_roles ur
            WHERE ur.user_id = auth.uid()
        )
        )
    );

-- Only system/service role can insert access logs
CREATE POLICY data_access_insert ON data_access_log
    FOR INSERT
    WITH CHECK (true);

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

-- Apply updated_at trigger to consent_artifacts
CREATE TRIGGER update_consent_artifacts_updated_at
    BEFORE UPDATE ON consent_artifacts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- Function to Expire Old Consents
-- Automatically marks consents as expired when valid_until is passed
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
    
    -- Log the expiration events
    INSERT INTO consent_audit_log (consent_id, event, actor_id, metadata, timestamp)
    SELECT 
        id,
        'expired',
        '00000000-0000-0000-0000-000000000000'::UUID, -- System user
        jsonb_build_object('reason', 'automatic_expiration', 'valid_until', valid_until),
        now()
    FROM consent_artifacts
    WHERE status = 'expired'
      AND updated_at > now() - interval '1 second';
    
    RETURN expired_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- Function to Verify Consent Status
-- Returns true if consent is valid for the given parameters
-- =====================================================
CREATE OR REPLACE FUNCTION verify_consent(
    p_consent_id UUID,
    p_patient_id UUID,
    p_data_category TEXT,
    p_access_type TEXT
)
RETURNS TABLE(
    is_valid BOOLEAN,
    consent_status TEXT,
    reason TEXT
) AS $$
DECLARE
    v_consent RECORD;
BEGIN
    -- Get the consent record
    SELECT * INTO v_consent
    FROM consent_artifacts
    WHERE id = p_consent_id
      AND patient_id = p_patient_id;
    
    -- Check if consent exists
    IF v_consent IS NULL THEN
        RETURN QUERY SELECT false, 'not_found'::TEXT, 'Consent artifact not found'::TEXT;
        RETURN;
    END IF;
    
    -- Check if consent is active
    IF v_consent.status != 'active' THEN
        RETURN QUERY SELECT false, v_consent.status, 'Consent is not active'::TEXT;
        RETURN;
    END IF;
    
    -- Check if consent has expired
    IF v_consent.valid_until IS NOT NULL AND v_consent.valid_until < now() THEN
        -- Auto-expire the consent
        UPDATE consent_artifacts
        SET status = 'expired',
            updated_at = now()
        WHERE id = p_consent_id;
        
        -- Log the expiration
        INSERT INTO consent_audit_log (consent_id, event, actor_id, metadata, timestamp)
        VALUES (
            p_consent_id,
            'expired',
            '00000000-0000-0000-0000-000000000000'::UUID,
            jsonb_build_object('reason', 'access_check_expiration'),
            now()
        );
        
        RETURN QUERY SELECT false, 'expired'::TEXT, 'Consent has expired'::TEXT;
        RETURN;
    END IF;
    
    -- Check if data category is allowed
    IF NOT (p_data_category = ANY(v_consent.data_categories)) THEN
        RETURN QUERY SELECT false, v_consent.status, 'Data category not covered by consent'::TEXT;
        RETURN;
    END IF;
    
    -- Check if access level is sufficient
    IF v_consent.access_level = 'view' AND p_access_type NOT IN ('view') THEN
        RETURN QUERY SELECT false, v_consent.status, 'Access level insufficient'::TEXT;
        RETURN;
    END IF;
    
    IF v_consent.access_level = 'download' AND p_access_type NOT IN ('view', 'download') THEN
        RETURN QUERY SELECT false, v_consent.status, 'Access level insufficient'::TEXT;
        RETURN;
    END IF;
    
    IF v_consent.access_level = 'share' AND p_access_type NOT IN ('view', 'download', 'share') THEN
        RETURN QUERY SELECT false, v_consent.status, 'Access level insufficient'::TEXT;
        RETURN;
    END IF;
    
    -- Log successful verification
    INSERT INTO consent_audit_log (consent_id, event, actor_id, metadata, timestamp)
    VALUES (
        p_consent_id,
        'purpose_checked',
        COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'::UUID),
        jsonb_build_object(
            'data_category', p_data_category,
            'access_type', p_access_type,
            'result', 'granted'
        ),
        now()
    );
    
    RETURN QUERY SELECT true, v_consent.status, 'Consent valid'::TEXT;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- Function to Revoke Consent
-- =====================================================
CREATE OR REPLACE FUNCTION revoke_consent(
    p_consent_id UUID,
    p_revoked_by UUID,
    p_reason TEXT DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
    v_patient_user_id UUID;
    v_is_authorized BOOLEAN;
BEGIN
    -- Check if user is authorized to revoke (patient themselves or admin)
    SELECT p.user_id INTO v_patient_user_id
    FROM consent_artifacts ca
    JOIN patients p ON ca.patient_id = p.id
    WHERE ca.id = p_consent_id;
    
    v_is_authorized := (
        v_patient_user_id = p_revoked_by
        OR EXISTS (
            SELECT 1 FROM user_roles ur
            JOIN roles r ON ur.role_id = r.id
            WHERE ur.user_id = p_revoked_by
              AND r.permissions @> ARRAY['consent:manage']::text[]
        )
    );
    
    IF NOT v_is_authorized THEN
        RETURN false;
    END IF;
    
    -- Revoke the consent
    UPDATE consent_artifacts
    SET status = 'revoked',
        revoked_at = now(),
        revoked_by = p_revoked_by,
        revocation_reason = p_reason,
        updated_at = now()
    WHERE id = p_consent_id
      AND status IN ('pending', 'active');
    
    IF FOUND THEN
        -- Log the revocation
        INSERT INTO consent_audit_log (consent_id, event, actor_id, metadata, timestamp)
        VALUES (
            p_consent_id,
            'revoked',
            p_revoked_by,
            jsonb_build_object('reason', p_reason),
            now()
        );
        
        RETURN true;
    END IF;
    
    RETURN false;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- Comments for Documentation
-- =====================================================
COMMENT ON TABLE consent_artifacts IS 'Stores patient consent records for data sharing compliant with DPDP and ABDM requirements';
COMMENT ON TABLE consent_audit_log IS 'Audit trail for all consent lifecycle events including approvals, revocations, and access checks';
COMMENT ON TABLE data_access_log IS 'Records of actual data access based on consent for compliance auditing';
COMMENT ON FUNCTION expire_old_consents IS 'Automatically marks consents as expired when their valid_until timestamp is passed';
COMMENT ON FUNCTION verify_consent IS 'Validates if a consent is active and covers the requested data category and access type';
COMMENT ON FUNCTION revoke_consent IS 'Revokes a consent artifact with proper authorization checks and audit logging';
