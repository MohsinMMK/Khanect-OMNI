DROP POLICY IF EXISTS jobs_tenant_isolation ON jobs;

CREATE POLICY jobs_tenant_isolation ON jobs
    FOR ALL
    USING (
        tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID
    )
    WITH CHECK (
        tenant_id = NULLIF(current_setting('app.current_tenant', true), '')::UUID
    );

CREATE POLICY jobs_worker_access ON jobs
    FOR ALL
    USING (current_setting('app.jobs_worker', true) = 'true')
    WITH CHECK (current_setting('app.jobs_worker', true) = 'true');
