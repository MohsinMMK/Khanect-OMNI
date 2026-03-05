CREATE TABLE agent_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    user_id TEXT NOT NULL,
    status VARCHAR(20) NOT NULL
        CHECK (status IN ('pending', 'running', 'paused', 'completed', 'failed', 'cancelled')),
    goal TEXT NOT NULL,
    agent_name VARCHAR(64) NOT NULL,
    context JSONB NOT NULL DEFAULT '{}',
    current_plan JSONB NOT NULL DEFAULT '{}',
    artifacts JSONB NOT NULL DEFAULT '{}',
    max_steps INTEGER NOT NULL DEFAULT 10,
    step_count INTEGER NOT NULL DEFAULT 0,
    max_cost_cents INTEGER NOT NULL DEFAULT 2500,
    spent_cost_cents INTEGER NOT NULL DEFAULT 0,
    confirmation_mode VARCHAR(32),
    last_error TEXT,
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE agent_job_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL REFERENCES agent_jobs(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL,
    step_index INTEGER NOT NULL,
    phase VARCHAR(16) NOT NULL
        CHECK (phase IN ('plan', 'act', 'observe')),
    title VARCHAR(255) NOT NULL,
    summary TEXT NOT NULL,
    input JSONB NOT NULL DEFAULT '{}',
    output JSONB NOT NULL DEFAULT '{}',
    tokens_used INTEGER NOT NULL DEFAULT 0,
    cost_cents INTEGER NOT NULL DEFAULT 0,
    duration_ms INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_agent_jobs_tenant_created ON agent_jobs (tenant_id, created_at DESC);
CREATE INDEX idx_agent_jobs_tenant_status ON agent_jobs (tenant_id, status);
CREATE INDEX idx_agent_job_steps_job_index ON agent_job_steps (job_id, step_index);
CREATE INDEX idx_agent_job_steps_tenant_job ON agent_job_steps (tenant_id, job_id);

ALTER TABLE agent_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_job_steps ENABLE ROW LEVEL SECURITY;

CREATE POLICY agent_jobs_tenant_isolation ON agent_jobs
    USING (tenant_id = current_setting('app.current_tenant')::UUID);

CREATE POLICY agent_job_steps_tenant_isolation ON agent_job_steps
    USING (tenant_id = current_setting('app.current_tenant')::UUID);
