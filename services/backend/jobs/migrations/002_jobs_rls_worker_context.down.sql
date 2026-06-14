DROP POLICY IF EXISTS jobs_worker_access ON jobs;
DROP POLICY IF EXISTS jobs_tenant_isolation ON jobs;

CREATE POLICY jobs_tenant_isolation ON jobs
    USING (tenant_id = current_setting('app.current_tenant')::UUID);
