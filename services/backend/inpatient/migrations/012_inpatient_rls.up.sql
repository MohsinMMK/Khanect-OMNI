-- Enable RLS on inpatient tables
ALTER TABLE IF EXISTS admissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS discharge_summaries ENABLE ROW LEVEL SECURITY;

-- Force RLS even for table owner
ALTER TABLE IF EXISTS admissions FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS discharge_summaries FORCE ROW LEVEL SECURITY;

-- Drop if exists to make idempotent
DROP POLICY IF EXISTS tenant_isolation_admissions ON admissions;
DROP POLICY IF EXISTS tenant_isolation_discharge_summaries ON discharge_summaries;

-- Tenant isolation policies
CREATE POLICY tenant_isolation_admissions ON admissions
  FOR ALL TO encore_backend
  USING (tenant_id = current_setting('app.current_tenant')::UUID);

CREATE POLICY tenant_isolation_discharge_summaries ON discharge_summaries
  FOR ALL TO encore_backend
  USING (tenant_id = current_setting('app.current_tenant')::UUID);
