DROP POLICY IF EXISTS agent_job_steps_tenant_isolation ON agent_job_steps;
DROP POLICY IF EXISTS agent_jobs_tenant_isolation ON agent_jobs;

ALTER TABLE IF EXISTS agent_job_steps DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS agent_jobs DISABLE ROW LEVEL SECURITY;

DROP TABLE IF EXISTS agent_job_steps;
DROP TABLE IF EXISTS agent_jobs;
