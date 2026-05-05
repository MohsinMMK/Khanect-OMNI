ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS integration_webhook_url TEXT,
ADD COLUMN IF NOT EXISTS integration_webhook_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS integration_api_key TEXT;
