CREATE TABLE IF NOT EXISTS compliance_audit_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  audit_type VARCHAR(20) NOT NULL CHECK (audit_type IN ('dpdp', 'abdm', 'full')),
  frequency VARCHAR(20) NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly')),
  day_of_week INTEGER CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sunday, for weekly
  time_of_day TIME NOT NULL DEFAULT '09:00',
  is_active BOOLEAN DEFAULT TRUE,
  last_run_at TIMESTAMP WITH TIME ZONE,
  next_run_at TIMESTAMP WITH TIME ZONE,
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS compliance_report_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  report_type VARCHAR(20) NOT NULL CHECK (report_type IN ('summary', 'detailed', 'full')),
  frequency VARCHAR(20) NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly')),
  format VARCHAR(10) NOT NULL CHECK (format IN ('json', 'csv', 'pdf')),
  recipients TEXT[] NOT NULL, -- Array of email addresses
  day_of_week INTEGER CHECK (day_of_week BETWEEN 0 AND 6),
  time_of_day TIME NOT NULL DEFAULT '09:00',
  is_active BOOLEAN DEFAULT TRUE,
  last_run_at TIMESTAMP WITH TIME ZONE,
  next_run_at TIMESTAMP WITH TIME ZONE,
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS compliance_schedule_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  schedule_id UUID NOT NULL,
  schedule_type VARCHAR(20) NOT NULL CHECK (schedule_type IN ('audit', 'report')),
  status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'running', 'completed', 'failed')),
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  result_summary TEXT,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_schedules_tenant ON compliance_audit_schedules(tenant_id);
CREATE INDEX IF NOT EXISTS idx_audit_schedules_next_run ON compliance_audit_schedules(next_run_at) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_report_schedules_tenant ON compliance_report_schedules(tenant_id);
CREATE INDEX IF NOT EXISTS idx_report_schedules_next_run ON compliance_report_schedules(next_run_at) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_schedule_jobs_tenant ON compliance_schedule_jobs(tenant_id);

-- RLS
ALTER TABLE compliance_audit_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_report_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_schedule_jobs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "tenant_audit_schedules" ON compliance_audit_schedules;
CREATE POLICY "tenant_audit_schedules" ON compliance_audit_schedules
  FOR ALL USING (tenant_id = get_my_tenant_id());

DROP POLICY IF EXISTS "tenant_report_schedules" ON compliance_report_schedules;
CREATE POLICY "tenant_report_schedules" ON compliance_report_schedules
  FOR ALL USING (tenant_id = get_my_tenant_id());

DROP POLICY IF EXISTS "tenant_schedule_jobs" ON compliance_schedule_jobs;
CREATE POLICY "tenant_schedule_jobs" ON compliance_schedule_jobs
  FOR ALL USING (tenant_id = get_my_tenant_id());
