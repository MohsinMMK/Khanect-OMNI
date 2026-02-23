-- Create unique index on appointments using start_time to prevent double-bookings
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_confirmed_appointment 
ON appointments(doctor_id, start_time)
WHERE status IN ('confirmed', 'scheduled', 'pending');;
