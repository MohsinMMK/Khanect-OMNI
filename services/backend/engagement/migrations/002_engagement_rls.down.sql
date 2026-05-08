DROP POLICY IF EXISTS tenant_isolation_health_timeline_events ON health_timeline_events;
ALTER TABLE health_timeline_events DISABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_appointment_reminders ON appointment_reminders;
ALTER TABLE appointment_reminders DISABLE ROW LEVEL SECURITY;
