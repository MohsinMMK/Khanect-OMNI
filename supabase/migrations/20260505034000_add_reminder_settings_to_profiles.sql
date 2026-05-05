-- Add reminder settings columns to profiles table
-- WS-003: Reminder Settings Backend

ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS reminder_appointment_hours INTEGER DEFAULT 24,
    ADD COLUMN IF NOT EXISTS reminder_medication_hours INTEGER DEFAULT 12,
    ADD COLUMN IF NOT EXISTS reminder_task_hours INTEGER DEFAULT 2;
