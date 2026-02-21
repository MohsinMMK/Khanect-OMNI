-- Create unique index on booking_intents without NOW() in WHERE clause
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_intent 
ON booking_intents(doctor_id, requested_date, requested_time_slot)
WHERE status IN ('slot_offered', 'checking_availability');;
