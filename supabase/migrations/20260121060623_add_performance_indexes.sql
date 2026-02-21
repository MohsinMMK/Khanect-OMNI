-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_appointments_doctor_time 
ON appointments(doctor_id, start_time, status);

CREATE INDEX IF NOT EXISTS idx_booking_intents_expires 
ON booking_intents(expires_at, status);

CREATE INDEX IF NOT EXISTS idx_booking_intents_session
ON booking_intents(session_id, status);

CREATE INDEX IF NOT EXISTS idx_appointments_booking_source
ON appointments(booking_source, created_at);;
