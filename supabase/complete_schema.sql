-- ============================================================================
-- ⚠️  STALE SCHEMA — DO NOT USE FOR FRESH SETUP
-- ============================================================================
-- This file was last updated on 2026-02-23 and is now OUT OF DATE.
-- Latest migration: 2026-04-15 (supabase/migrations/)
--
-- For fresh Supabase project setup, run migrations in sequence instead:
--   psql -f supabase/migrations/001_*.sql ... (in filename order)
--
-- This file is kept for reference only. It is missing ~15 migrations worth
-- of schema changes (billing storage, wards/beds, patient documents, clinical
-- records, medications, profile status, and more).
-- ============================================================================
-- KHANECT OMNI HEALTH - COMPLETE DATABASE SCHEMA (REFERENCE ONLY)
-- ============================================================================
-- Date: 2026-02-23
-- Description: Complete schema including all tables, RLS policies, functions,
--              and indexes for multi-tenant healthcare SaaS with ABDM compliance
-- ============================================================================

-- ============================================================================
-- SECTION 1: CORE FOUNDATION (Must Run First)
-- ============================================================================

-- ---------------------------------------------------------
-- 1.1 Tenants Table (Multi-tenant isolation root)
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    
    -- Organization details
    legal_name TEXT,
    tax_id TEXT,
    registration_number TEXT,
    
    -- Contact information
    email TEXT,
    phone TEXT,
    address_line1 TEXT,
    address_line2 TEXT,
    city TEXT,
    state TEXT,
    postal_code TEXT,
    country TEXT DEFAULT 'India',
    
    -- Settings (flexible JSONB)
    settings JSONB DEFAULT '{}',
    
    -- Billing
    plan_type TEXT DEFAULT 'trial' CHECK (plan_type IN ('trial', 'basic', 'professional', 'enterprise')),
    plan_expires_at TIMESTAMPTZ,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    is_verified BOOLEAN DEFAULT false,
    
    -- ABDM-specific
    abdm_facility_id TEXT,
    abdm_enabled BOOLEAN DEFAULT false,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tenants_slug ON tenants(slug);
CREATE INDEX IF NOT EXISTS idx_tenants_is_active ON tenants(is_active);
CREATE INDEX IF NOT EXISTS idx_tenants_abdm_facility_id ON tenants(abdm_facility_id) WHERE abdm_facility_id IS NOT NULL;

ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;

-- Tenants are viewable by authenticated users
CREATE POLICY tenants_select_active ON tenants
    FOR SELECT USING (is_active = true);

COMMENT ON TABLE tenants IS 'Multi-tenant isolation root - each hospital/organization is a tenant';

-- ---------------------------------------------------------
-- 1.2 Roles Table (RBAC foundation)
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    
    -- Role details
    name TEXT NOT NULL,
    description TEXT,
    
    -- Permissions array for flexible RBAC
    permissions TEXT[] DEFAULT '{}',
    
    -- Role hierarchy (for inheritance)
    parent_role_id UUID REFERENCES roles(id) ON DELETE SET NULL,
    
    -- Is this a system default role?
    is_system BOOLEAN DEFAULT false,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Unique constraint per tenant
    UNIQUE(tenant_id, name)
);

CREATE INDEX IF NOT EXISTS idx_roles_tenant_id ON roles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_roles_is_system ON roles(is_system);

ALTER TABLE roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY roles_select_tenant ON roles
    FOR SELECT USING (
        tenant_id IN (SELECT tenant_id FROM users WHERE id = auth.uid())
        OR is_system = true
    );

COMMENT ON TABLE roles IS 'Role-based access control definitions per tenant';

-- Insert default system roles
INSERT INTO roles (name, description, permissions, is_system) VALUES
('super_admin', 'Full system access across all tenants', 
    ARRAY['*'], true),
('tenant_admin', 'Full access within tenant', 
    ARRAY['tenant:manage', 'user:manage', 'role:manage', 'patient:read', 'patient:write', 'audit:read', 'settings:manage'], true),
('provider', 'Healthcare provider (doctor, nurse)', 
    ARRAY['patient:read', 'patient:write', 'appointment:manage', 'prescription:write', 'consent:read', 'consent:manage'], true),
('staff', 'Hospital staff', 
    ARRAY['patient:read', 'appointment:read', 'task:manage', 'consent:read'], true),
('patient', 'Patient user', 
    ARRAY['patient:read_own', 'appointment:read_own', 'consent:manage_own'], true)
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------
-- 1.3 Users Table (Auth profiles)
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    role_id UUID REFERENCES roles(id) ON DELETE SET NULL,
    
    -- Profile
    email TEXT NOT NULL,
    first_name TEXT,
    last_name TEXT,
    phone TEXT,
    
    -- Role override (for special cases)
    role_override TEXT,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    phone_verified BOOLEAN DEFAULT false,
    
    -- MFA
    mfa_enabled BOOLEAN DEFAULT false,
    mfa_secret TEXT,
    
    -- Metadata
    avatar_url TEXT,
    preferences JSONB DEFAULT '{}',
    
    -- Link to patient record (if user is a patient)
    patient_id UUID,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_login_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_users_tenant_id ON users(tenant_id);
CREATE INDEX IF NOT EXISTS idx_users_role_id ON users(role_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_is_active ON users(is_active);
CREATE INDEX IF NOT EXISTS idx_users_patient_id ON users(patient_id) WHERE patient_id IS NOT NULL;

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Users can see themselves
CREATE POLICY users_select_own ON users
    FOR SELECT USING (id = auth.uid());

-- Admins can see users in their tenant
CREATE POLICY users_select_admin ON users
    FOR SELECT USING (
        tenant_id IN (SELECT tenant_id FROM users WHERE id = auth.uid())
        AND EXISTS (
            SELECT 1 FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE u.id = auth.uid()
              AND r.permissions @> ARRAY['user:manage']::text[]
        )
    );

COMMENT ON TABLE users IS 'User profiles linked to Supabase Auth, with tenant and role assignments';

-- ============================================================================
-- SECTION 2: PATIENT MANAGEMENT
-- ============================================================================

-- ---------------------------------------------------------
-- 2.1 Patients Table
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Personal Information
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    date_of_birth DATE,
    gender TEXT CHECK (gender IN ('male', 'female', 'other', 'unknown')),
    
    -- Contact Information
    phone TEXT,
    email TEXT,
    address_line1 TEXT,
    address_line2 TEXT,
    city TEXT,
    state TEXT,
    postal_code TEXT,
    country TEXT DEFAULT 'India',
    
    -- Medical Information
    blood_type TEXT,
    allergies TEXT[],
    medical_history TEXT,
    
    -- Emergency Contact
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    
    -- ABHA (Ayushman Bharat Health Account) - ABDM
    abha_number TEXT,
    abha_verified_at TIMESTAMPTZ,
    abha_verification_method TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Soft delete
    deleted_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT true,
    
    -- Constraints
    CONSTRAINT chk_abha_number_format CHECK (abha_number IS NULL OR abha_number ~ '^\d{14}$')
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_patients_tenant_id ON patients(tenant_id);
CREATE INDEX IF NOT EXISTS idx_patients_phone ON patients(phone) WHERE phone IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_patients_name ON patients(last_name, first_name);
CREATE INDEX IF NOT EXISTS idx_patients_active ON patients(tenant_id, is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_patients_created_at ON patients(created_at DESC);
CREATE UNIQUE INDEX idx_patients_abha_number ON patients(abha_number) WHERE abha_number IS NOT NULL;
CREATE INDEX idx_patients_abha_verified ON patients(abha_number, abha_verified_at) WHERE abha_number IS NOT NULL;

-- RLS
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

CREATE POLICY patients_select_own ON patients
    FOR SELECT USING (
        user_id = auth.uid()
        OR EXISTS (
            SELECT 1 FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE u.id = auth.uid()
              AND u.tenant_id = patients.tenant_id
              AND r.permissions @> ARRAY['patient:read']::text[]
        )
    );

CREATE POLICY patients_insert_tenant ON patients
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE u.id = auth.uid()
              AND u.tenant_id = patients.tenant_id
              AND r.permissions @> ARRAY['patient:write']::text[]
        )
    );

CREATE POLICY patients_update_tenant ON patients
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE u.id = auth.uid()
              AND u.tenant_id = patients.tenant_id
              AND r.permissions @> ARRAY['patient:write']::text[]
        )
    );

COMMENT ON TABLE patients IS 'Patient records with multi-tenant isolation and ABHA support';

-- ---------------------------------------------------------
-- 2.2 Trigger: Auto-update updated_at
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_patients_updated_at
    BEFORE UPDATE ON patients
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- SECTION 3: MOBILE SYNC INFRASTRUCTURE
-- ============================================================================

-- ---------------------------------------------------------
-- 3.1 Upload Sessions (Chunked file uploads)
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS upload_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    filename TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size BIGINT NOT NULL CHECK (size > 0),
    chunks_total INTEGER NOT NULL CHECK (chunks_total > 0),
    chunks_received INTEGER NOT NULL DEFAULT 0 CHECK (chunks_received >= 0),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'uploading', 'completed', 'failed', 'cancelled')),
    storage_path TEXT,
    metadata JSONB DEFAULT '{}',
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT chunks_received_check CHECK (chunks_received <= chunks_total)
);

CREATE INDEX idx_upload_sessions_tenant_user ON upload_sessions(tenant_id, user_id);
CREATE INDEX idx_upload_sessions_status ON upload_sessions(status);

ALTER TABLE upload_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY upload_sessions_own ON upload_sessions
    FOR ALL USING (user_id = auth.uid());

COMMENT ON TABLE upload_sessions IS 'Tracks chunked file uploads from mobile devices';

-- ---------------------------------------------------------
-- 3.2 Sync Checkpoints (Delta sync state)
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS sync_checkpoints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    device_id TEXT NOT NULL,
    entity TEXT NOT NULL, -- 'patients', 'appointments', 'tasks'
    last_sync_at TIMESTAMPTZ,
    cursor TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    UNIQUE(user_id, tenant_id, device_id, entity)
);

CREATE INDEX idx_sync_checkpoints_user ON sync_checkpoints(user_id, device_id);
CREATE INDEX idx_sync_checkpoints_last_sync ON sync_checkpoints(last_sync_at);

ALTER TABLE sync_checkpoints ENABLE ROW LEVEL SECURITY;

CREATE POLICY sync_checkpoints_own ON sync_checkpoints
    FOR ALL USING (user_id = auth.uid());

COMMENT ON TABLE sync_checkpoints IS 'Stores delta sync state per user/device/entity';

-- ---------------------------------------------------------
-- 3.3 Soft Delete Tracking (for sync)
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS patients_deleted (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    deleted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_by UUID REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX idx_patients_deleted_tenant ON patients_deleted(tenant_id, deleted_at);

ALTER TABLE patients_deleted ENABLE ROW LEVEL SECURITY;

CREATE POLICY patients_deleted_tenant ON patients_deleted
    FOR SELECT USING (tenant_id IN (SELECT tenant_id FROM users WHERE id = auth.uid()));

CREATE TABLE IF NOT EXISTS appointments_deleted (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    deleted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_by UUID REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX idx_appointments_deleted_tenant ON appointments_deleted(tenant_id, deleted_at);

ALTER TABLE appointments_deleted ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------
-- 3.4 Functions
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION cleanup_stalled_uploads(cutoff_hours INTEGER DEFAULT 24)
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM upload_sessions
    WHERE status IN ('pending', 'uploading')
      AND created_at < NOW() - (cutoff_hours || ' hours')::INTERVAL;
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- SECTION 4: PUSH NOTIFICATIONS
-- ============================================================================

-- ---------------------------------------------------------
-- 4.1 Push Tokens
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS push_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    token TEXT NOT NULL,
    platform TEXT NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
    device_info JSONB DEFAULT '{}',
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_used_at TIMESTAMPTZ,
    invalid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    UNIQUE(token, platform)
);

CREATE INDEX idx_push_tokens_user ON push_tokens(user_id, platform);
CREATE INDEX idx_push_tokens_active ON push_tokens(tenant_id, is_active);

ALTER TABLE push_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY push_tokens_own ON push_tokens
    FOR ALL USING (user_id = auth.uid());

-- ---------------------------------------------------------
-- 4.2 Push Notification Queue
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS push_notification_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token TEXT NOT NULL,
    platform TEXT NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    data JSONB DEFAULT '{}',
    priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'critical')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'sent', 'failed', 'retrying', 'cancelled')),
    retry_count INTEGER NOT NULL DEFAULT 0 CHECK (retry_count >= 0),
    error_message TEXT,
    processed_at TIMESTAMPTZ,
    scheduled_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_push_queue_processing ON push_notification_queue(status, priority, scheduled_at) 
    WHERE status IN ('pending', 'retrying');

ALTER TABLE push_notification_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY push_queue_own ON push_notification_queue
    FOR SELECT USING (user_id = auth.uid());

-- ---------------------------------------------------------
-- 4.3 Functions
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION register_push_token(
    p_user_id UUID,
    p_tenant_id UUID,
    p_token TEXT,
    p_platform TEXT,
    p_device_info JSONB DEFAULT '{}'
)
RETURNS UUID AS $$
DECLARE
    token_id UUID;
BEGIN
    UPDATE push_tokens
    SET user_id = p_user_id, tenant_id = p_tenant_id, is_active = true,
        last_used_at = NOW(), device_info = COALESCE(p_device_info, device_info),
        updated_at = NOW(), invalid_at = NULL
    WHERE token = p_token AND platform = p_platform
    RETURNING id INTO token_id;
    
    IF token_id IS NULL THEN
        INSERT INTO push_tokens (user_id, tenant_id, token, platform, device_info, is_active, last_used_at)
        VALUES (p_user_id, p_tenant_id, p_token, p_platform, p_device_info, true, NOW())
        RETURNING id INTO token_id;
    END IF;
    
    RETURN token_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION queue_push_notification(
    p_user_id UUID,
    p_title TEXT,
    p_body TEXT,
    p_data JSONB DEFAULT '{}',
    p_priority TEXT DEFAULT 'normal'
)
RETURNS INTEGER AS $$
DECLARE
    queued_count INTEGER := 0;
    token_record RECORD;
BEGIN
    FOR token_record IN 
        SELECT token, platform FROM push_tokens 
        WHERE user_id = p_user_id AND is_active = true
    LOOP
        INSERT INTO push_notification_queue (user_id, token, platform, title, body, data, priority)
        VALUES (p_user_id, token_record.token, token_record.platform, p_title, p_body, p_data, p_priority);
        queued_count := queued_count + 1;
    END LOOP;
    RETURN queued_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- SECTION 5: CONSENT MANAGEMENT (ABDM/DPDP Compliance)
-- ============================================================================

-- ---------------------------------------------------------
-- 5.1 Consent Artifacts
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS consent_artifacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    requester_id UUID NOT NULL,
    requester_type TEXT NOT NULL CHECK (requester_type IN ('provider', 'facility', 'application', 'research', 'insurance', 'abdm_gateway')),
    purpose TEXT NOT NULL,
    purpose_description TEXT,
    data_categories TEXT[] NOT NULL DEFAULT '{}',
    access_level TEXT NOT NULL CHECK (access_level IN ('view', 'download', 'share', 'process')),
    valid_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    valid_until TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'expired', 'revoked', 'rejected')),
    revoked_at TIMESTAMPTZ,
    revoked_by UUID REFERENCES users(id) ON DELETE SET NULL,
    revocation_reason TEXT,
    signature TEXT,
    verified_at TIMESTAMPTZ,
    created_by UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_consent_artifacts_tenant_patient ON consent_artifacts(tenant_id, patient_id);
CREATE INDEX idx_consent_artifacts_tenant_status ON consent_artifacts(tenant_id, status);
CREATE INDEX idx_consent_artifacts_active_consents ON consent_artifacts(patient_id, status) WHERE status = 'active';

ALTER TABLE consent_artifacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY consent_artifacts_select_patient ON consent_artifacts
    FOR SELECT USING (
        patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
        OR requester_id = auth.uid()
        OR created_by = auth.uid()
        OR EXISTS (
            SELECT 1 FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE u.id = auth.uid() AND u.tenant_id = consent_artifacts.tenant_id
              AND r.permissions @> ARRAY['consent:read']::text[]
        )
    );

CREATE POLICY consent_artifacts_insert ON consent_artifacts
    FOR INSERT WITH CHECK (
        tenant_id IN (SELECT tenant_id FROM users WHERE id = auth.uid())
    );

CREATE POLICY consent_artifacts_update ON consent_artifacts
    FOR UPDATE USING (
        created_by = auth.uid()
        OR EXISTS (
            SELECT 1 FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE u.id = auth.uid() AND r.permissions @> ARRAY['consent:manage']::text[]
        )
    );

-- ---------------------------------------------------------
-- 5.2 Consent Audit Log
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS consent_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    consent_id UUID NOT NULL REFERENCES consent_artifacts(id) ON DELETE CASCADE,
    event TEXT NOT NULL CHECK (event IN ('created', 'viewed', 'approved', 'rejected', 'revoked', 'expired', 'access_granted', 'access_denied', 'signature_verified', 'purpose_checked')),
    actor_id UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
    metadata JSONB DEFAULT '{}',
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_consent_audit_consent ON consent_audit_log(consent_id, timestamp);

ALTER TABLE consent_audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY consent_audit_insert ON consent_audit_log
    FOR INSERT WITH CHECK (true);

-- ---------------------------------------------------------
-- 5.3 Data Access Log
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS data_access_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    consent_id UUID REFERENCES consent_artifacts(id) ON DELETE SET NULL,
    accessor_id UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    access_type TEXT NOT NULL CHECK (access_type IN ('view', 'download', 'share', 'process', 'export', 'print')),
    resource_type TEXT NOT NULL,
    resource_id UUID,
    details JSONB DEFAULT '{}',
    ip_address INET,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_data_access_patient ON data_access_log(patient_id, timestamp);
CREATE INDEX idx_data_access_consent ON data_access_log(consent_id);

ALTER TABLE data_access_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY data_access_insert ON data_access_log
    FOR INSERT WITH CHECK (true);

-- ---------------------------------------------------------
-- 5.4 Consent Functions
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION expire_old_consents()
RETURNS INTEGER AS $$
DECLARE
    expired_count INTEGER;
BEGIN
    UPDATE consent_artifacts
    SET status = 'expired', updated_at = NOW()
    WHERE status = 'active' AND valid_until IS NOT NULL AND valid_until < NOW();
    
    GET DIAGNOSTICS expired_count = ROW_COUNT;
    
    INSERT INTO consent_audit_log (consent_id, event, actor_id, metadata, timestamp)
    SELECT id, 'expired', '00000000-0000-0000-0000-000000000000'::UUID,
           jsonb_build_object('reason', 'automatic_expiration'), NOW()
    FROM consent_artifacts
    WHERE status = 'expired' AND updated_at > NOW() - INTERVAL '1 second';
    
    RETURN expired_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION verify_consent(
    p_consent_id UUID,
    p_patient_id UUID,
    p_data_category TEXT,
    p_access_type TEXT
)
RETURNS TABLE(is_valid BOOLEAN, consent_status TEXT, reason TEXT) AS $$
DECLARE
    v_consent RECORD;
BEGIN
    SELECT * INTO v_consent FROM consent_artifacts
    WHERE id = p_consent_id AND patient_id = p_patient_id;
    
    IF v_consent IS NULL THEN
        RETURN QUERY SELECT false, 'not_found'::TEXT, 'Consent artifact not found'::TEXT;
        RETURN;
    END IF;
    
    IF v_consent.status != 'active' THEN
        RETURN QUERY SELECT false, v_consent.status, 'Consent is not active'::TEXT;
        RETURN;
    END IF;
    
    IF v_consent.valid_until IS NOT NULL AND v_consent.valid_until < NOW() THEN
        UPDATE consent_artifacts SET status = 'expired', updated_at = NOW() WHERE id = p_consent_id;
        INSERT INTO consent_audit_log (consent_id, event, actor_id, metadata, timestamp)
        VALUES (p_consent_id, 'expired', '00000000-0000-0000-0000-000000000000'::UUID,
                jsonb_build_object('reason', 'access_check_expiration'), NOW());
        RETURN QUERY SELECT false, 'expired'::TEXT, 'Consent has expired'::TEXT;
        RETURN;
    END IF;
    
    IF NOT (p_data_category = ANY(v_consent.data_categories)) THEN
        RETURN QUERY SELECT false, v_consent.status, 'Data category not covered'::TEXT;
        RETURN;
    END IF;
    
    IF v_consent.access_level = 'view' AND p_access_type NOT IN ('view') THEN
        RETURN QUERY SELECT false, v_consent.status, 'Access level insufficient'::TEXT;
        RETURN;
    END IF;
    
    INSERT INTO consent_audit_log (consent_id, event, actor_id, metadata, timestamp)
    VALUES (p_consent_id, 'purpose_checked', COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'::UUID),
            jsonb_build_object('data_category', p_data_category, 'access_type', p_access_type, 'result', 'granted'), NOW());
    
    RETURN QUERY SELECT true, v_consent.status, 'Consent valid'::TEXT;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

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
    SELECT p.user_id INTO v_patient_user_id
    FROM consent_artifacts ca
    JOIN patients p ON ca.patient_id = p.id
    WHERE ca.id = p_consent_id;
    
    v_is_authorized := (
        v_patient_user_id = p_revoked_by
        OR EXISTS (
            SELECT 1 FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE u.id = p_revoked_by
              AND r.permissions @> ARRAY['consent:manage']::text[]
        )
    );
    
    IF NOT v_is_authorized THEN
        RETURN false;
    END IF;
    
    UPDATE consent_artifacts
    SET status = 'revoked', revoked_at = NOW(), revoked_by = p_revoked_by,
        revocation_reason = p_reason, updated_at = NOW()
    WHERE id = p_consent_id AND status IN ('pending', 'active');
    
    IF FOUND THEN
        INSERT INTO consent_audit_log (consent_id, event, actor_id, metadata, timestamp)
        VALUES (p_consent_id, 'revoked', p_revoked_by, jsonb_build_object('reason', p_reason), NOW());
        RETURN true;
    END IF;
    
    RETURN false;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- SECTION 6: COMPREHENSIVE AUDIT LOGGING
-- ============================================================================

-- ---------------------------------------------------------
-- 6.1 Audit Log Table
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
    actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
    actor_type TEXT NOT NULL DEFAULT 'user' CHECK (actor_type IN ('user', 'system', 'api_key', 'service', 'external')),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    patient_id UUID REFERENCES patients(id) ON DELETE SET NULL,
    resource_type TEXT NOT NULL,
    resource_id UUID,
    action TEXT NOT NULL CHECK (action IN ('create', 'read', 'update', 'delete', 'export', 'share', 'access', 'login', 'logout', 'approve', 'reject', 'revoke')),
    reason TEXT,
    data_categories TEXT[] DEFAULT '{}',
    consent_id UUID REFERENCES consent_artifacts(id) ON DELETE SET NULL,
    ip_address INET,
    user_agent TEXT,
    metadata JSONB DEFAULT '{}',
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_log_tenant_timestamp ON audit_log(tenant_id, timestamp);
CREATE INDEX idx_audit_log_patient_timestamp ON audit_log(patient_id, timestamp);
CREATE INDEX idx_audit_log_event_timestamp ON audit_log(event_type, timestamp);
CREATE INDEX idx_audit_log_data_access ON audit_log(patient_id, timestamp)
    WHERE action IN ('access', 'export', 'share') OR event_type LIKE 'data_access.%';
CREATE INDEX idx_audit_log_security ON audit_log(event_type, timestamp)
    WHERE event_type LIKE 'security.%' OR event_type LIKE 'auth.%';

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY audit_log_select_admin ON audit_log
    FOR SELECT USING (
        tenant_id IN (SELECT tenant_id FROM users WHERE id = auth.uid())
        AND EXISTS (
            SELECT 1 FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE u.id = auth.uid() AND r.permissions @> ARRAY['audit:read']::text[]
        )
    );

CREATE POLICY audit_log_select_own ON audit_log
    FOR SELECT USING (actor_id = auth.uid());

CREATE POLICY audit_log_insert ON audit_log
    FOR INSERT WITH CHECK (true);

CREATE POLICY audit_log_update ON audit_log FOR UPDATE USING (false);
CREATE POLICY audit_log_delete ON audit_log FOR DELETE USING (false);

-- ---------------------------------------------------------
-- 6.2 Audit Functions
-- ---------------------------------------------------------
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
    INSERT INTO audit_log (event_type, actor_id, actor_type, tenant_id, patient_id, resource_type, resource_id,
                          action, reason, data_categories, consent_id, ip_address, user_agent, metadata, timestamp)
    VALUES (p_event_type, p_actor_id, p_actor_type, p_tenant_id, p_patient_id, p_resource_type, p_resource_id,
            p_action, p_reason, COALESCE(p_data_categories, '{}'), p_consent_id, p_ip_address, p_user_agent, p_metadata, NOW())
    RETURNING id INTO v_log_id;
    RETURN v_log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_patient_audit_trail(
    p_patient_id UUID,
    p_start_date TIMESTAMPTZ DEFAULT NULL,
    p_end_date TIMESTAMPTZ DEFAULT NULL,
    p_limit INTEGER DEFAULT 100
)
RETURNS TABLE (id UUID, event_type TEXT, actor_id UUID, actor_type TEXT, action TEXT, resource_type TEXT,
               resource_id UUID, reason TEXT, timestamp TIMESTAMPTZ, metadata JSONB) AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM users u
        JOIN roles r ON u.role_id = r.id
        WHERE u.id = auth.uid()
          AND (r.permissions @> ARRAY['audit:read']::text[] OR r.permissions @> ARRAY['compliance:audit']::text[])
    ) THEN
        RAISE EXCEPTION 'Insufficient permissions';
    END IF;
    
    RETURN QUERY
    SELECT al.id, al.event_type, al.actor_id, al.actor_type, al.action, al.resource_type,
           al.resource_id, al.reason, al.timestamp, al.metadata
    FROM audit_log al
    WHERE al.patient_id = p_patient_id
      AND (p_start_date IS NULL OR al.timestamp >= p_start_date)
      AND (p_end_date IS NULL OR al.timestamp <= p_end_date)
    ORDER BY al.timestamp DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION detect_suspicious_activity(
    p_lookback_hours INTEGER DEFAULT 24,
    p_failed_login_threshold INTEGER DEFAULT 5
)
RETURNS TABLE (alert_type TEXT, actor_id UUID, details JSONB, event_count BIGINT,
               first_occurrence TIMESTAMPTZ, last_occurrence TIMESTAMPTZ) AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM users u
        JOIN roles r ON u.role_id = r.id
        WHERE u.id = auth.uid()
          AND (r.permissions @> ARRAY['security:monitor']::text[] OR r.permissions @> ARRAY['compliance:audit']::text[])
    ) THEN
        RAISE EXCEPTION 'Insufficient permissions';
    END IF;
    
    -- Failed login spike
    RETURN QUERY
    SELECT 'failed_login_spike'::TEXT, al.actor_id,
           jsonb_build_object('event_type', al.event_type, 'ip_addresses', array_agg(DISTINCT al.ip_address)),
           COUNT(*), MIN(al.timestamp), MAX(al.timestamp)
    FROM audit_log al
    WHERE al.event_type = 'auth.failed_login'
      AND al.timestamp > NOW() - (p_lookback_hours || ' hours')::INTERVAL
    GROUP BY al.actor_id, al.event_type
    HAVING COUNT(*) >= p_failed_login_threshold;
    
    -- After hours access
    RETURN QUERY
    SELECT 'after_hours_access'::TEXT, al.actor_id,
           jsonb_build_object('event_types', array_agg(DISTINCT al.event_type)),
           COUNT(*), MIN(al.timestamp), MAX(al.timestamp)
    FROM audit_log al
    WHERE al.timestamp > NOW() - (p_lookback_hours || ' hours')::INTERVAL
      AND (EXTRACT(HOUR FROM al.timestamp) < 6 OR EXTRACT(HOUR FROM al.timestamp) > 22)
      AND al.event_type LIKE 'patient.%'
    GROUP BY al.actor_id
    HAVING COUNT(*) >= 10;
    
    -- Bulk data access
    RETURN QUERY
    SELECT 'bulk_data_access'::TEXT, al.actor_id,
           jsonb_build_object('distinct_patients', COUNT(DISTINCT al.patient_id)),
           COUNT(*), MIN(al.timestamp), MAX(al.timestamp)
    FROM audit_log al
    WHERE al.timestamp > NOW() - (p_lookback_hours || ' hours')::INTERVAL
      AND al.action IN ('access', 'export', 'read') AND al.patient_id IS NOT NULL
    GROUP BY al.actor_id
    HAVING COUNT(DISTINCT al.patient_id) >= 50;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- SECTION 7: ABHA FUNCTIONS (ABDM)
-- ============================================================================

CREATE OR REPLACE FUNCTION find_patient_by_abha(
    p_abha_number TEXT,
    p_tenant_id UUID
)
RETURNS TABLE (id UUID, tenant_id UUID, first_name TEXT, last_name TEXT, phone TEXT,
               abha_number TEXT, abha_verified_at TIMESTAMPTZ) AS $$
BEGIN
    IF p_abha_number !~ '^\d{14}$' THEN
        RAISE EXCEPTION 'Invalid ABHA number format. Expected 14 digits.';
    END IF;
    
    RETURN QUERY
    SELECT p.id, p.tenant_id, p.first_name, p.last_name, p.phone, p.abha_number, p.abha_verified_at
    FROM patients p
    WHERE p.abha_number = p_abha_number AND p.tenant_id = p_tenant_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION verify_patient_abha(
    p_patient_id UUID,
    p_abha_number TEXT,
    p_verified_by UUID,
    p_verification_method TEXT DEFAULT 'mobile_otp'
)
RETURNS BOOLEAN AS $$
DECLARE
    v_tenant_id UUID;
BEGIN
    IF p_abha_number !~ '^\d{14}$' THEN
        RAISE EXCEPTION 'Invalid ABHA number format. Expected 14 digits.';
    END IF;
    
    IF EXISTS (SELECT 1 FROM patients WHERE abha_number = p_abha_number AND id != p_patient_id) THEN
        RAISE EXCEPTION 'ABHA number already linked to another patient';
    END IF;
    
    SELECT tenant_id INTO v_tenant_id FROM patients WHERE id = p_patient_id;
    
    UPDATE patients
    SET abha_number = p_abha_number, abha_verified_at = NOW(),
        abha_verification_method = p_verification_method, updated_at = NOW()
    WHERE id = p_patient_id;
    
    PERFORM create_audit_log('patient.abha_verified', p_verified_by, 'user', v_tenant_id, p_patient_id,
                            'patient', p_patient_id::TEXT, 'verify', NULL, NULL, NULL, NULL, NULL,
                            jsonb_build_object('abha_number', p_abha_number, 'verification_method', p_verification_method));
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION find_patient_by_abha(TEXT, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION verify_patient_abha(UUID, TEXT, UUID, TEXT) TO authenticated;

-- ============================================================================
-- SECTION 8: TRIGGERS FOR UPDATED_AT
-- ============================================================================

CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_roles_updated_at BEFORE UPDATE ON roles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_consent_artifacts_updated_at BEFORE UPDATE ON consent_artifacts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_upload_sessions_updated_at BEFORE UPDATE ON upload_sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sync_checkpoints_updated_at BEFORE UPDATE ON sync_checkpoints
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_push_tokens_updated_at BEFORE UPDATE ON push_tokens
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- SECTION 9: COMMENTS
-- ============================================================================

COMMENT ON TABLE tenants IS 'Multi-tenant isolation root - each hospital/organization is a tenant';
COMMENT ON TABLE roles IS 'Role-based access control definitions per tenant';
COMMENT ON TABLE users IS 'User profiles linked to Supabase Auth, with tenant and role assignments';
COMMENT ON TABLE patients IS 'Patient records with multi-tenant isolation and ABHA support';
COMMENT ON TABLE upload_sessions IS 'Tracks chunked file uploads from mobile devices';
COMMENT ON TABLE sync_checkpoints IS 'Stores delta sync state per user/device/entity';
COMMENT ON TABLE push_tokens IS 'Stores push notification tokens per user/device';
COMMENT ON TABLE push_notification_queue IS 'Queue for push notification delivery';
COMMENT ON TABLE consent_artifacts IS 'Stores patient consent records for data sharing (DPDP/ABDM compliant)';
COMMENT ON TABLE consent_audit_log IS 'Audit trail for all consent lifecycle events';
COMMENT ON TABLE data_access_log IS 'Records of actual data access based on consent';
COMMENT ON TABLE audit_log IS 'Comprehensive audit trail for all system events';

-- ============================================================================
-- END OF SCHEMA
-- ============================================================================
