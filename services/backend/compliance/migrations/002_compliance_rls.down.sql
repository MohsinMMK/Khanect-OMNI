DROP POLICY IF EXISTS tenant_isolation_compliance_reports ON compliance_reports;
ALTER TABLE compliance_reports DISABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_anonymization_jobs ON anonymization_jobs;
ALTER TABLE anonymization_jobs DISABLE ROW LEVEL SECURITY;
