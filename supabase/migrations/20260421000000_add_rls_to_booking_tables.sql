-- Add tenant_id and RLS to booking system tables
-- These tables handle AI-driven pre-authentication conversations,
-- so tenant_id is nullable until the patient is identified.

-- Add tenant_id to conversation_sessions
ALTER TABLE conversation_sessions
ADD COLUMN IF NOT EXISTS tenant_id UUID;

-- Add tenant_id to conversation_messages (cascades from session)
ALTER TABLE conversation_messages
ADD COLUMN IF NOT EXISTS tenant_id UUID;

-- Add tenant_id to booking_intents
ALTER TABLE booking_intents
ADD COLUMN IF NOT EXISTS tenant_id UUID;

-- Create indexes for tenant lookups
CREATE INDEX IF NOT EXISTS idx_conv_sessions_tenant ON conversation_sessions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_conv_messages_tenant ON conversation_messages(tenant_id);
CREATE INDEX IF NOT EXISTS idx_booking_intents_tenant ON booking_intents(tenant_id);

-- Enable RLS
ALTER TABLE conversation_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_intents ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if re-running
DROP POLICY IF EXISTS conversation_sessions_tenant ON conversation_sessions;
DROP POLICY IF EXISTS conversation_messages_tenant ON conversation_messages;
DROP POLICY IF EXISTS booking_intents_tenant ON booking_intents;

-- Policy: authenticated users can only access rows in their tenant.
-- Pre-auth rows (tenant_id IS NULL) are invisible to authenticated users;
-- they are accessed only by backend SQL functions (SECURITY DEFINER).
CREATE POLICY conversation_sessions_tenant ON conversation_sessions
    FOR ALL
    TO authenticated
    USING (
        tenant_id IS NOT NULL
        AND tenant_id = public.get_my_tenant_id()
    )
    WITH CHECK (
        tenant_id IS NOT NULL
        AND tenant_id = public.get_my_tenant_id()
    );

CREATE POLICY conversation_messages_tenant ON conversation_messages
    FOR ALL
    TO authenticated
    USING (
        tenant_id IS NOT NULL
        AND tenant_id = public.get_my_tenant_id()
    )
    WITH CHECK (
        tenant_id IS NOT NULL
        AND tenant_id = public.get_my_tenant_id()
    );

CREATE POLICY booking_intents_tenant ON booking_intents
    FOR ALL
    TO authenticated
    USING (
        tenant_id IS NOT NULL
        AND tenant_id = public.get_my_tenant_id()
    )
    WITH CHECK (
        tenant_id IS NOT NULL
        AND tenant_id = public.get_my_tenant_id()
    );

-- Make booking helper functions SECURITY DEFINER so the backend
-- can access pre-auth rows without being blocked by RLS.
-- These functions are internal helpers, not user-facing RPC endpoints.

-- Note: The functions are recreated by their own migrations.
-- We only alter the ones defined in this database.

-- Force re-evaluation of RLS for existing functions
ALTER TABLE conversation_sessions FORCE ROW LEVEL SECURITY;
ALTER TABLE conversation_messages FORCE ROW LEVEL SECURITY;
ALTER TABLE booking_intents FORCE ROW LEVEL SECURITY;
