CREATE TABLE IF NOT EXISTS icu_alarm_thresholds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  vital_type VARCHAR(30) NOT NULL,
  min_value FLOAT,
  max_value FLOAT,
  severity VARCHAR(20) NOT NULL DEFAULT 'warning',
  enabled BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_icu_alarm_thresholds_tenant ON icu_alarm_thresholds(tenant_id);

CREATE TABLE IF NOT EXISTS icu_alarms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  patient_id UUID NOT NULL,
  admission_id UUID,
  bed_id UUID,
  vital_type VARCHAR(30) NOT NULL,
  vital_value FLOAT NOT NULL,
  threshold_value FLOAT,
  threshold_type VARCHAR(10) NOT NULL,
  severity VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  acknowledged_by UUID,
  acknowledged_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_icu_alarms_tenant_patient ON icu_alarms(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_icu_alarms_status ON icu_alarms(status);
CREATE INDEX IF NOT EXISTS idx_icu_alarms_created_at ON icu_alarms(created_at);

CREATE TABLE IF NOT EXISTS icu_alarm_acknowledgments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alarm_id UUID NOT NULL REFERENCES icu_alarms(id) ON DELETE CASCADE,
  acknowledged_by UUID NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
