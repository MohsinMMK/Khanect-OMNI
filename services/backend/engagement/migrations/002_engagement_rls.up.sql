ALTER TABLE health_timeline_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_timeline_events FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_health_timeline_events ON health_timeline_events;
CREATE POLICY tenant_isolation_health_timeline_events
  ON health_timeline_events
  FOR ALL
  TO encore_backend
  USING (tenant_id = current_setting('app.current_tenant')::UUID);

ALTER TABLE appointment_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointment_reminders FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_appointment_reminders ON appointment_reminders;
CREATE POLICY tenant_isolation_appointment_reminders
  ON appointment_reminders
  FOR ALL
  TO encore_backend
  USING (tenant_id = current_setting('app.current_tenant')::UUID);
