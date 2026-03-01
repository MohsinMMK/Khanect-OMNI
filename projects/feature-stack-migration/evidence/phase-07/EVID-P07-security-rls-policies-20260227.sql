-- ============================================================================
-- EVID-P07: Row Level Security Policy Templates
-- Phase 07 - Self-Hosted Supabase Platform Build
-- Date: 2026-02-27
-- Compliance: HIPAA, DPDP (India), SOC 2
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. INITIAL SETUP: Enable RLS Extension and Configuration
-- ----------------------------------------------------------------------------

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Set up tenant context configuration
ALTER DATABASE postgres SET "app.current_tenant" = '';
ALTER DATABASE postgres SET "app.current_user_role" = '';

-- Helper function to set tenant context securely
CREATE OR REPLACE FUNCTION set_tenant_context(p_tenant_id UUID, p_user_role TEXT DEFAULT NULL)
RETURNS VOID AS $$
BEGIN
  PERFORM set_config('app.current_tenant', p_tenant_id::TEXT, FALSE);
  IF p_user_role IS NOT NULL THEN
    PERFORM set_config('app.current_user_role', p_user_role, FALSE);
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ----------------------------------------------------------------------------
-- 2. BASE RLS POLICIES: Enable RLS on All Tables
-- ----------------------------------------------------------------------------

-- Core tables requiring RLS
DO $$
DECLARE
  tbl RECORD;
BEGIN
  FOR tbl IN 
    SELECT tablename 
    FROM pg_tables 
    WHERE schemaname = 'public'
    AND tablename NOT IN ('schema_migrations', 'seed_files')
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl.tablename);
    EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY;', tbl.tablename);
    RAISE NOTICE 'RLS enabled on table: %', tbl.tablename;
  END LOOP;
END $$;

-- ----------------------------------------------------------------------------
-- 3. TENANT ISOLATION POLICIES
-- ----------------------------------------------------------------------------

-- Policy: Users can only access data from their tenant
CREATE POLICY tenant_isolation_policy ON public.patients
  FOR ALL
  USING (tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID);

CREATE POLICY tenant_isolation_policy ON public.appointments
  FOR ALL
  USING (tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID);

CREATE POLICY tenant_isolation_policy ON public.staff
  FOR ALL
  USING (tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID);

CREATE POLICY tenant_isolation_policy ON public.documents
  FOR ALL
  USING (tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID);

CREATE POLICY tenant_isolation_policy ON public.tasks
  FOR ALL
  USING (tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID);

-- ----------------------------------------------------------------------------
-- 4. USER-SPECIFIC POLICIES
-- ----------------------------------------------------------------------------

-- Policy: Users can only access their own profile
CREATE POLICY user_own_profile ON public.profiles
  FOR SELECT
  USING (id = auth.uid());

CREATE POLICY user_own_profile_update ON public.profiles
  FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Policy: Patients can only see their own records
CREATE POLICY patient_own_records ON public.patients
  FOR SELECT
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.staff 
      WHERE user_id = auth.uid() 
      AND tenant_id = public.patients.tenant_id
    )
  );

-- Policy: Users can only access their own documents
CREATE POLICY user_document_access ON public.documents
  FOR SELECT
  USING (
    created_by = auth.uid() OR
    patient_id IN (
      SELECT id FROM public.patients 
      WHERE user_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM public.staff 
      WHERE user_id = auth.uid() 
      AND tenant_id = public.documents.tenant_id
    )
  );

-- ----------------------------------------------------------------------------
-- 5. ROLE-BASED ACCESS POLICIES
-- ----------------------------------------------------------------------------

-- Helper function to check user role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
DECLARE
  user_role TEXT;
BEGIN
  SELECT role INTO user_role
  FROM public.profiles
  WHERE id = auth.uid();
  RETURN COALESCE(user_role, 'patient');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Policy: Admin full access within tenant
CREATE POLICY admin_full_access ON public.patients
  FOR ALL
  USING (
    tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID AND
    get_user_role() = 'admin'
  )
  WITH CHECK (
    tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID AND
    get_user_role() = 'admin'
  );

CREATE POLICY admin_full_access ON public.staff
  FOR ALL
  USING (
    tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID AND
    get_user_role() = 'admin'
  )
  WITH CHECK (
    tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID AND
    get_user_role() = 'admin'
  );

-- Policy: Provider access to patient data
CREATE POLICY provider_patient_access ON public.patients
  FOR SELECT
  USING (
    tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID AND
    get_user_role() IN ('admin', 'provider', 'nurse')
  );

CREATE POLICY provider_patient_update ON public.patients
  FOR UPDATE
  USING (
    tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID AND
    get_user_role() IN ('admin', 'provider')
  )
  WITH CHECK (
    tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID AND
    get_user_role() IN ('admin', 'provider')
  );

-- Policy: Staff access to appointments
CREATE POLICY staff_appointment_access ON public.appointments
  FOR ALL
  USING (
    tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID AND
    get_user_role() IN ('admin', 'provider', 'nurse', 'staff')
  )
  WITH CHECK (
    tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID AND
    get_user_role() IN ('admin', 'provider', 'nurse', 'staff')
  );

-- Policy: Staff can manage tasks
CREATE POLICY staff_task_access ON public.tasks
  FOR ALL
  USING (
    tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID AND
    (
      get_user_role() IN ('admin', 'staff', 'nurse') OR
      assigned_to = auth.uid()
    )
  )
  WITH CHECK (
    tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID AND
    get_user_role() IN ('admin', 'staff', 'nurse')
  );

-- Policy: Patient access (read-only for most data)
CREATE POLICY patient_read_access ON public.appointments
  FOR SELECT
  USING (
    patient_id IN (
      SELECT id FROM public.patients 
      WHERE user_id = auth.uid()
    )
  );

-- ----------------------------------------------------------------------------
-- 6. SOFT-DELETE POLICIES
-- ----------------------------------------------------------------------------

-- Helper function to check if user can access soft-deleted records
CREATE OR REPLACE FUNCTION can_access_deleted()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN get_user_role() IN ('admin', 'compliance_officer');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Policy: Soft-delete filter (default view excludes deleted)
CREATE POLICY hide_soft_deleted ON public.patients
  FOR SELECT
  USING (deleted_at IS NULL OR can_access_deleted());

CREATE POLICY hide_soft_deleted ON public.staff
  FOR SELECT
  USING (deleted_at IS NULL OR can_access_deleted());

CREATE POLICY hide_soft_deleted ON public.documents
  FOR SELECT
  USING (deleted_at IS NULL OR can_access_deleted());

CREATE POLICY hide_soft_deleted ON public.appointments
  FOR SELECT
  USING (deleted_at IS NULL OR can_access_deleted());

CREATE POLICY hide_soft_deleted ON public.tasks
  FOR SELECT
  USING (deleted_at IS NULL OR can_access_deleted());

-- Only admins can hard delete
CREATE POLICY restrict_hard_delete ON public.patients
  FOR DELETE
  USING (get_user_role() = 'admin');

CREATE POLICY restrict_hard_delete ON public.staff
  FOR DELETE
  USING (get_user_role() = 'admin');

-- ----------------------------------------------------------------------------
-- 7. AUDIT LOG TABLE POLICIES
-- ----------------------------------------------------------------------------

-- Create audit log table
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID,
  action TEXT NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE', 'SELECT')),
  old_data JSONB,
  new_data JSONB,
  performed_by UUID NOT NULL,
  performed_at TIMESTAMPTZ DEFAULT NOW(),
  ip_address INET,
  user_agent TEXT,
  session_id TEXT,
  
  CONSTRAINT fk_audit_tenant 
    FOREIGN KEY (tenant_id) REFERENCES public.tenants(id)
);

-- Enable RLS on audit logs
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs FORCE ROW LEVEL SECURITY;

-- Policy: Audit logs are append-only
CREATE POLICY audit_append_only ON public.audit_logs
  FOR INSERT
  WITH CHECK (tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID);

-- Policy: Only admins and compliance officers can read audit logs
CREATE POLICY audit_read_restricted ON public.audit_logs
  FOR SELECT
  USING (
    tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID AND
    get_user_role() IN ('admin', 'compliance_officer')
  );

-- Policy: No updates or deletes allowed on audit logs
CREATE POLICY audit_no_update ON public.audit_logs
  FOR UPDATE
  USING (FALSE);

CREATE POLICY audit_no_delete ON public.audit_logs
  FOR DELETE
  USING (FALSE);

-- Create audit trigger function
CREATE OR REPLACE FUNCTION create_audit_log()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'DELETE') THEN
    INSERT INTO public.audit_logs (
      tenant_id, table_name, record_id, action, 
      old_data, performed_by
    ) VALUES (
      OLD.tenant_id, TG_TABLE_NAME, OLD.id, 'DELETE',
      to_jsonb(OLD), auth.uid()
    );
    RETURN OLD;
  ELSIF (TG_OP = 'UPDATE') THEN
    INSERT INTO public.audit_logs (
      tenant_id, table_name, record_id, action,
      old_data, new_data, performed_by
    ) VALUES (
      NEW.tenant_id, TG_TABLE_NAME, NEW.id, 'UPDATE',
      to_jsonb(OLD), to_jsonb(NEW), auth.uid()
    );
    RETURN NEW;
  ELSIF (TG_OP = 'INSERT') THEN
    INSERT INTO public.audit_logs (
      tenant_id, table_name, record_id, action,
      new_data, performed_by
    ) VALUES (
      NEW.tenant_id, TG_TABLE_NAME, NEW.id, 'INSERT',
      to_jsonb(NEW), auth.uid()
    );
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply audit triggers to sensitive tables
CREATE TRIGGER audit_patients
  AFTER INSERT OR UPDATE OR DELETE ON public.patients
  FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_staff
  AFTER INSERT OR UPDATE OR DELETE ON public.staff
  FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_documents
  AFTER INSERT OR UPDATE OR DELETE ON public.documents
  FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_appointments
  AFTER INSERT OR UPDATE OR DELETE ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION create_audit_log();

-- ----------------------------------------------------------------------------
-- 8. CONSENT AND HIPAA-SPECIFIC POLICIES
-- ----------------------------------------------------------------------------

-- Consent artifacts table
CREATE TABLE IF NOT EXISTS public.consent_artifacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  patient_id UUID NOT NULL,
  consent_type TEXT NOT NULL,
  granted BOOLEAN NOT NULL DEFAULT FALSE,
  granted_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  purpose TEXT NOT NULL,
  data_elements TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT fk_consent_tenant 
    FOREIGN KEY (tenant_id) REFERENCES public.tenants(id),
  CONSTRAINT fk_consent_patient 
    FOREIGN KEY (patient_id) REFERENCES public.patients(id)
);

ALTER TABLE public.consent_artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_artifacts FORCE ROW LEVEL SECURITY;

-- Policy: Consent management
CREATE POLICY consent_tenant_isolation ON public.consent_artifacts
  FOR ALL
  USING (tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID);

-- Policy: Patients can view their own consent records
CREATE POLICY consent_patient_view ON public.consent_artifacts
  FOR SELECT
  USING (
    patient_id IN (
      SELECT id FROM public.patients 
      WHERE user_id = auth.uid()
    ) OR
    get_user_role() IN ('admin', 'provider', 'compliance_officer')
  );

-- Helper function to check valid consent
CREATE OR REPLACE FUNCTION has_valid_consent(
  p_patient_id UUID, 
  p_purpose TEXT,
  p_data_element TEXT DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
  v_has_consent BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM public.consent_artifacts
    WHERE patient_id = p_patient_id
    AND purpose = p_purpose
    AND granted = TRUE
    AND (expires_at IS NULL OR expires_at > NOW())
    AND (p_data_element IS NULL OR p_data_element = ANY(data_elements))
  ) INTO v_has_consent;
  
  RETURN v_has_consent;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Policy: PHI access requires consent
CREATE POLICY phi_consent_required ON public.patients
  FOR SELECT
  USING (
    get_user_role() IN ('admin', 'emergency') OR
    has_valid_consent(id, 'treatment') OR
    user_id = auth.uid()
  );

-- ----------------------------------------------------------------------------
-- 9. POLICY VERIFICATION QUERIES
-- ----------------------------------------------------------------------------

-- Query: List all tables with RLS status
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled,
  forcerowsecurity as rls_forced
FROM pg_tables
JOIN pg_class ON pg_tables.tablename = pg_class.relname
WHERE schemaname = 'public'
ORDER BY tablename;

-- Query: List all policies on a specific table
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual as using_expression,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Query: Count policies per table
SELECT 
  tablename,
  COUNT(*) as policy_count
FROM pg_policies
WHERE schemaname = 'public'
GROUP BY tablename
ORDER BY policy_count DESC;

-- Query: Verify tenant isolation (should return no rows if properly isolated)
WITH tenant_context AS (
  SELECT set_config('app.current_tenant', '11111111-1111-1111-1111-111111111111', false)
)
SELECT 'TENANT ISOLATION BREACH' as alert, *
FROM public.patients
WHERE tenant_id != '11111111-1111-1111-1111-111111111111'::UUID
LIMIT 10;

-- Query: Test policy effectiveness
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  -- Set test tenant context
  PERFORM set_config('app.current_tenant', '00000000-0000-0000-0000-000000000000', false);
  
  -- Attempt to count patients (should return 0 due to RLS)
  SELECT COUNT(*) INTO v_count FROM public.patients;
  
  IF v_count = 0 THEN
    RAISE NOTICE '✅ Tenant isolation working correctly';
  ELSE
    RAISE WARNING '❌ Tenant isolation breach detected: % records visible', v_count;
  END IF;
END $$;

-- Query: Audit log integrity check
SELECT 
  table_name,
  action,
  COUNT(*) as record_count,
  MIN(performed_at) as earliest,
  MAX(performed_at) as latest
FROM public.audit_logs
WHERE performed_at > NOW() - INTERVAL '24 hours'
GROUP BY table_name, action
ORDER BY record_count DESC;

-- Query: Policy coverage analysis
SELECT 
  t.tablename,
  COUNT(DISTINCT p.policyname) as policy_count,
  CASE 
    WHEN COUNT(DISTINCT p.policyname) = 0 THEN '❌ NO POLICIES'
    WHEN COUNT(DISTINCT p.policyname) < 2 THEN '⚠️ MINIMAL COVERAGE'
    ELSE '✅ ADEQUATE COVERAGE'
  END as coverage_status
FROM pg_tables t
LEFT JOIN pg_policies p ON t.tablename = p.tablename AND p.schemaname = 'public'
WHERE t.schemaname = 'public'
  AND t.tablename NOT IN ('schema_migrations', 'seed_files', 'audit_logs')
GROUP BY t.tablename
ORDER BY policy_count ASC;

-- ----------------------------------------------------------------------------
-- 10. COMPLIANCE VERIFICATION FUNCTIONS
-- ----------------------------------------------------------------------------

-- Function: Verify HIPAA access controls
CREATE OR REPLACE FUNCTION verify_hipaa_access_controls()
RETURNS TABLE (
  check_name TEXT,
  status TEXT,
  details TEXT
) AS $$
BEGIN
  -- Check 1: RLS enabled on all tables
  RETURN QUERY
  SELECT 
    'RLS Enabled on All Tables'::TEXT,
    CASE WHEN COUNT(*) = 0 THEN 'PASS' ELSE 'FAIL' END,
    COALESCE(
      string_agg(tablename, ', '),
      'All tables have RLS enabled'
    )
  FROM pg_tables
  JOIN pg_class ON pg_tables.tablename = pg_class.relname
  WHERE schemaname = 'public'
    AND NOT rowsecurity
    AND tablename NOT IN ('schema_migrations', 'seed_files');
  
  -- Check 2: Audit logging enabled
  RETURN QUERY
  SELECT 
    'Audit Logging Enabled'::TEXT,
    CASE WHEN EXISTS (
      SELECT 1 FROM pg_trigger 
      WHERE tgname LIKE 'audit_%'
    ) THEN 'PASS' ELSE 'FAIL' END,
    'Audit triggers on sensitive tables'::TEXT;
  
  -- Check 3: Tenant isolation policies exist
  RETURN QUERY
  SELECT 
    'Tenant Isolation Policies'::TEXT,
    CASE WHEN COUNT(*) > 0 THEN 'PASS' ELSE 'FAIL' END,
    COUNT(*)::TEXT || ' tenant isolation policies found'
  FROM pg_policies
  WHERE policyname LIKE '%tenant%' OR policyname LIKE '%isolation%';
  
  -- Check 4: Soft delete policies
  RETURN QUERY
  SELECT 
    'Soft Delete Policies'::TEXT,
    CASE WHEN COUNT(*) > 0 THEN 'PASS' ELSE 'FAIL' END,
    COUNT(*)::TEXT || ' soft delete policies found'
  FROM pg_policies
  WHERE policyname LIKE '%soft%' OR policyname LIKE '%deleted%';
  
  -- Check 5: Role-based policies
  RETURN QUERY
  SELECT 
    'Role-Based Access Policies'::TEXT,
    CASE WHEN COUNT(*) > 0 THEN 'PASS' ELSE 'FAIL' END,
    COUNT(*)::TEXT || ' role-based policies found'
  FROM pg_policies
  WHERE policyname LIKE '%role%' OR policyname LIKE '%admin%' OR policyname LIKE '%provider%';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Run compliance verification
SELECT * FROM verify_hipaa_access_controls();

-- ----------------------------------------------------------------------------
-- 11. EMERGENCY POLICY DISABLE/ENABLE (Use with extreme caution)
-- ----------------------------------------------------------------------------

-- Function to temporarily disable RLS (emergency only)
CREATE OR REPLACE FUNCTION emergency_disable_rls(p_table_name TEXT)
RETURNS VOID AS $$
BEGIN
  -- Log emergency action
  INSERT INTO public.audit_logs (
    tenant_id, table_name, record_id, action,
    new_data, performed_by
  ) VALUES (
    '00000000-0000-0000-0000-000000000000'::UUID,
    'EMERGENCY_RLS_DISABLE',
    gen_random_uuid(),
    'UPDATE',
    jsonb_build_object('table', p_table_name, 'action', 'RLS_DISABLED'),
    auth.uid()
  );
  
  -- Execute disable
  EXECUTE format('ALTER TABLE %I DISABLE ROW LEVEL SECURITY', p_table_name);
  
  RAISE WARNING 'EMERGENCY: RLS disabled on table % by user %', p_table_name, auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to re-enable RLS
CREATE OR REPLACE FUNCTION emergency_enable_rls(p_table_name TEXT)
RETURNS VOID AS $$
BEGIN
  EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', p_table_name);
  EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', p_table_name);
  
  -- Log re-enable
  INSERT INTO public.audit_logs (
    tenant_id, table_name, record_id, action,
    new_data, performed_by
  ) VALUES (
    '00000000-0000-0000-0000-000000000000'::UUID,
    'EMERGENCY_RLS_ENABLE',
    gen_random_uuid(),
    'UPDATE',
    jsonb_build_object('table', p_table_name, 'action', 'RLS_ENABLED'),
    auth.uid()
  );
  
  RAISE NOTICE 'RLS re-enabled on table %', p_table_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ----------------------------------------------------------------------------
-- 12. DOCUMENTATION AND METADATA
-- ----------------------------------------------------------------------------

COMMENT ON FUNCTION set_tenant_context IS 'Securely sets the tenant context for RLS policies. Must be called before tenant-scoped queries.';
COMMENT ON FUNCTION get_user_role IS 'Retrieves the role of the currently authenticated user.';
COMMENT ON FUNCTION can_access_deleted IS 'Determines if the current user can view soft-deleted records.';
COMMENT ON FUNCTION has_valid_consent IS 'Validates patient consent for HIPAA-compliant data access.';
COMMENT ON FUNCTION verify_hipaa_access_controls IS 'Runs compliance checks for HIPAA access control requirements.';
COMMENT ON FUNCTION emergency_disable_rls IS 'EMERGENCY ONLY: Disables RLS on a table. All actions are logged.';
COMMENT ON TABLE public.audit_logs IS 'Immutable audit trail for all data modifications. Append-only, no updates or deletes allowed.';

-- ============================================================================
-- END OF RLS POLICY TEMPLATES
-- ============================================================================
