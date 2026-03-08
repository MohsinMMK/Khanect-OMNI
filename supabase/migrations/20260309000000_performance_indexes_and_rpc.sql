-- Performance indexes for commonly queried columns
-- Addresses: appointment lookups, task filtering, bed occupancy queries

-- Appointments: patient detail view, schedule queries
CREATE INDEX IF NOT EXISTS idx_appointments_patient_tenant
  ON appointments(tenant_id, patient_id, scheduled_at DESC);

CREATE INDEX IF NOT EXISTS idx_appointments_provider_time
  ON appointments(tenant_id, provider_id, scheduled_at);

-- Tasks: patient-scoped task lookups, staff task list
CREATE INDEX IF NOT EXISTS idx_tasks_tenant_patient
  ON tasks(tenant_id, patient_id)
  WHERE status IN ('pending', 'in_progress');

CREATE INDEX IF NOT EXISTS idx_tasks_tenant_assignment
  ON tasks(tenant_id, assigned_to, status);

-- Beds: patient bed lookup, ward occupancy
CREATE INDEX IF NOT EXISTS idx_beds_patient_tenant
  ON beds(tenant_id, patient_id)
  WHERE status = 'occupied';

CREATE INDEX IF NOT EXISTS idx_beds_ward_status
  ON beds(tenant_id, ward_id, status);

-- Aggregate ward bed counts without fetching all rows
CREATE OR REPLACE FUNCTION aggregate_ward_beds(p_tenant_id uuid)
RETURNS TABLE(ward_id uuid, status text, count bigint)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT b.ward_id, b.status::text, count(*)::bigint
  FROM beds b
  WHERE b.tenant_id = p_tenant_id
  GROUP BY b.ward_id, b.status;
$$;
