ALTER TABLE compliance_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_reports FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_compliance_reports ON compliance_reports;
CREATE POLICY tenant_isolation_compliance_reports
  ON compliance_reports
  FOR ALL
  TO encore_backend
  USING (tenant_id = current_setting('app.current_tenant')::UUID);

ALTER TABLE anonymization_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE anonymization_jobs FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_anonymization_jobs ON anonymization_jobs;
CREATE POLICY tenant_isolation_anonymization_jobs
  ON anonymization_jobs
  FOR ALL
  TO encore_backend
  USING (tenant_id = current_setting('app.current_tenant')::UUID);
