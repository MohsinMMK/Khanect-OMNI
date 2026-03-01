-- Migration: Tenant RLS Policies
-- Phase 12: Tenant Context And RLS Enforcement

-- Enable RLS on all tenant-scoped tables

-- Patients table
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "tenant_isolation_patients" ON patients;
CREATE POLICY "tenant_isolation_patients" ON patients
    USING (tenant_id = current_setting('app.current_tenant')::uuid)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::uuid);

-- Appointments table
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "tenant_isolation_appointments" ON appointments;
CREATE POLICY "tenant_isolation_appointments" ON appointments
    USING (tenant_id = current_setting('app.current_tenant')::uuid)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::uuid);

-- Billing / Invoices table
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "tenant_isolation_invoices" ON invoices;
CREATE POLICY "tenant_isolation_invoices" ON invoices
    USING (tenant_id = current_setting('app.current_tenant')::uuid)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::uuid);

-- Inventory table
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "tenant_isolation_inventory" ON inventory;
CREATE POLICY "tenant_isolation_inventory" ON inventory
    USING (tenant_id = current_setting('app.current_tenant')::uuid)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::uuid);

-- Documents table
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "tenant_isolation_documents" ON documents;
CREATE POLICY "tenant_isolation_documents" ON documents
    USING (tenant_id = current_setting('app.current_tenant')::uuid)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::uuid);

-- Tasks table
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "tenant_isolation_tasks" ON tasks;
CREATE POLICY "tenant_isolation_tasks" ON tasks
    USING (tenant_id = current_setting('app.current_tenant')::uuid)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::uuid);

-- Audit logs (append-only, tenant-scoped)
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "tenant_isolation_audit_logs" ON audit_logs;
CREATE POLICY "tenant_isolation_audit_logs" ON audit_logs
    USING (tenant_id = current_setting('app.current_tenant')::uuid);

-- Note: audit_logs don't have WITH CHECK to enforce append-only

-- Consent artifacts (ABDM)
ALTER TABLE consent_artifacts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "tenant_isolation_consent" ON consent_artifacts;
CREATE POLICY "tenant_isolation_consent" ON consent_artifacts
    USING (tenant_id = current_setting('app.current_tenant')::uuid)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::uuid);

-- Create function to set tenant context
CREATE OR REPLACE FUNCTION set_tenant_context(tenant_id uuid)
RETURNS void AS $$
BEGIN
    PERFORM set_config('app.current_tenant', tenant_id::text, true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to clear tenant context
CREATE OR REPLACE FUNCTION clear_tenant_context()
RETURNS void AS $$
BEGIN
    PERFORM set_config('app.current_tenant', '', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get current tenant
CREATE OR REPLACE FUNCTION get_current_tenant()
RETURNS uuid AS $$
BEGIN
    RETURN current_setting('app.current_tenant')::uuid;
EXCEPTION
    WHEN OTHERS THEN
        RETURN NULL;
END;
$$ LANGUAGE plpgsql STABLE;

-- Comments
COMMENT ON POLICY "tenant_isolation_patients" ON patients IS 'Isolates patient data by tenant';
COMMENT ON POLICY "tenant_isolation_appointments" ON appointments IS 'Isolates appointment data by tenant';
COMMENT ON POLICY "tenant_isolation_invoices" ON invoices IS 'Isolates invoice data by tenant';
COMMENT ON POLICY "tenant_isolation_inventory" ON inventory IS 'Isolates inventory data by tenant';
COMMENT ON POLICY "tenant_isolation_documents" ON documents IS 'Isolates document data by tenant';
COMMENT ON POLICY "tenant_isolation_tasks" ON tasks IS 'Isolates task data by tenant';
COMMENT ON POLICY "tenant_isolation_audit_logs" ON audit_logs IS 'Isolates audit log data by tenant';
COMMENT ON POLICY "tenant_isolation_consent" ON consent_artifacts IS 'Isolates consent data by tenant';
