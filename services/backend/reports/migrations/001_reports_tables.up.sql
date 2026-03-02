-- Report scheduling, history, and jobs
CREATE TABLE scheduled_reports (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id   UUID NOT NULL,
    name        VARCHAR(255) NOT NULL,
    report_type VARCHAR(50) NOT NULL,
    format      VARCHAR(20) NOT NULL DEFAULT 'json',
    schedule    VARCHAR(100) NOT NULL,
    recipients  TEXT[],
    parameters  JSONB,
    is_active   BOOLEAN NOT NULL DEFAULT true,
    last_run_at TIMESTAMPTZ,
    next_run_at TIMESTAMPTZ,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by  UUID
);

CREATE TABLE report_history (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id    UUID NOT NULL,
    report_type  VARCHAR(50) NOT NULL,
    format       VARCHAR(20) NOT NULL,
    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    generated_by UUID,
    period_start DATE,
    period_end   DATE,
    file_size    BIGINT,
    file_path    VARCHAR(500),
    expires_at   TIMESTAMPTZ
);

CREATE TABLE report_jobs (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scheduled_report_id UUID REFERENCES scheduled_reports(id) ON DELETE CASCADE,
    tenant_id           UUID NOT NULL,
    status              VARCHAR(20) NOT NULL DEFAULT 'pending',
    started_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at        TIMESTAMPTZ,
    error_message       TEXT,
    report_id           UUID REFERENCES report_history(id) ON DELETE SET NULL
);

-- Indexes
CREATE INDEX idx_scheduled_reports_tenant ON scheduled_reports(tenant_id);
CREATE INDEX idx_scheduled_reports_active ON scheduled_reports(tenant_id, is_active);
CREATE INDEX idx_report_history_tenant ON report_history(tenant_id);
CREATE INDEX idx_report_history_generated ON report_history(tenant_id, generated_at);
CREATE INDEX idx_report_jobs_tenant ON report_jobs(tenant_id);
CREATE INDEX idx_report_jobs_status ON report_jobs(tenant_id, status);

-- RLS
ALTER TABLE scheduled_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY scheduled_reports_tenant_isolation ON scheduled_reports
    USING (tenant_id = current_setting('app.current_tenant')::UUID);

CREATE POLICY report_history_tenant_isolation ON report_history
    USING (tenant_id = current_setting('app.current_tenant')::UUID);

CREATE POLICY report_jobs_tenant_isolation ON report_jobs
    USING (tenant_id = current_setting('app.current_tenant')::UUID);
