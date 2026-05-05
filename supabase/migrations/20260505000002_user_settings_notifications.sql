-- Add notification preference columns to user_settings table (WS-002)
ALTER TABLE public.user_settings
ADD COLUMN IF NOT EXISTS notification_email_appointments BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS notification_email_billing BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS notification_email_alerts BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS notification_push_appointments BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS notification_push_alerts BOOLEAN DEFAULT true;
