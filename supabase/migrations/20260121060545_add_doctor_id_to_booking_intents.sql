-- Add missing doctor_id column to booking_intents
ALTER TABLE booking_intents
ADD COLUMN IF NOT EXISTS doctor_id BIGINT;;
