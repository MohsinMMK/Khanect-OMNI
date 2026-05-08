DROP POLICY IF EXISTS tenant_isolation_admissions ON admissions;
DROP POLICY IF EXISTS tenant_isolation_discharge_summaries ON discharge_summaries;
ALTER TABLE IF EXISTS admissions DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS discharge_summaries DISABLE ROW LEVEL SECURITY;
