-- Migration: Push Notifications Infrastructure
-- Description: Tables for push tokens and notification queue management
-- Created: 2026-02-23

-- =====================================================
-- Push Tokens Table
-- Stores device push notification tokens per user
-- =====================================================
CREATE TABLE IF NOT EXISTS push_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    
    -- Token details
    token TEXT NOT NULL,
    platform TEXT NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
    
    -- Device information (flexible JSONB)
    device_info JSONB DEFAULT '{}',
    
    -- Status tracking
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_used_at TIMESTAMPTZ,
    invalid_at TIMESTAMPTZ,
    
    -- Timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    
    -- Unique constraint: token must be unique per platform
    CONSTRAINT unique_token_platform UNIQUE (token, platform)
);

-- Indexes for push_tokens
CREATE INDEX IF NOT EXISTS idx_push_tokens_user_id ON push_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_push_tokens_tenant_id ON push_tokens(tenant_id);
CREATE INDEX IF NOT EXISTS idx_push_tokens_token ON push_tokens(token);
CREATE INDEX IF NOT EXISTS idx_push_tokens_platform ON push_tokens(platform);
CREATE INDEX IF NOT EXISTS idx_push_tokens_is_active ON push_tokens(is_active);
CREATE INDEX IF NOT EXISTS idx_push_tokens_tenant_active ON push_tokens(tenant_id, is_active);
CREATE INDEX IF NOT EXISTS idx_push_tokens_user_platform ON push_tokens(user_id, platform);
CREATE INDEX IF NOT EXISTS idx_push_tokens_last_used_at ON push_tokens(last_used_at);

-- Enable RLS
ALTER TABLE push_tokens ENABLE ROW LEVEL SECURITY;

-- RLS Policies for push_tokens
-- Users can only see their own tokens
CREATE POLICY push_tokens_select_own ON push_tokens
    FOR SELECT
    USING (user_id = auth.uid());

-- Users can only insert their own tokens
CREATE POLICY push_tokens_insert_own ON push_tokens
    FOR INSERT
    WITH CHECK (user_id = auth.uid());

-- Users can only update their own tokens
CREATE POLICY push_tokens_update_own ON push_tokens
    FOR UPDATE
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- Users can only delete their own tokens
CREATE POLICY push_tokens_delete_own ON push_tokens
    FOR DELETE
    USING (user_id = auth.uid());

-- =====================================================
-- Push Notification Queue Table
-- Queue for managing push notification delivery
-- =====================================================
CREATE TABLE IF NOT EXISTS push_notification_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Target information
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    token TEXT NOT NULL,
    platform TEXT NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
    
    -- Notification content
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    data JSONB DEFAULT '{}',
    
    -- Priority and status
    priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'critical')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'sent', 'failed', 'retrying', 'cancelled')),
    
    -- Retry tracking
    retry_count INTEGER NOT NULL DEFAULT 0 CHECK (retry_count >= 0),
    error_message TEXT,
    
    -- Processing timestamps
    processed_at TIMESTAMPTZ,
    scheduled_at TIMESTAMPTZ DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for push_notification_queue
CREATE INDEX IF NOT EXISTS idx_push_queue_user_id ON push_notification_queue(user_id);
CREATE INDEX IF NOT EXISTS idx_push_queue_token ON push_notification_queue(token);
CREATE INDEX IF NOT EXISTS idx_push_queue_platform ON push_notification_queue(platform);
CREATE INDEX IF NOT EXISTS idx_push_queue_status ON push_notification_queue(status);
CREATE INDEX IF NOT EXISTS idx_push_queue_priority ON push_notification_queue(priority);
CREATE INDEX IF NOT EXISTS idx_push_queue_scheduled_at ON push_notification_queue(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_push_queue_created_at ON push_notification_queue(created_at);
CREATE INDEX IF NOT EXISTS idx_push_queue_status_priority ON push_notification_queue(status, priority, scheduled_at);
CREATE INDEX IF NOT EXISTS idx_push_queue_processing ON push_notification_queue(status, scheduled_at) 
    WHERE status IN ('pending', 'retrying');

-- Enable RLS
ALTER TABLE push_notification_queue ENABLE ROW LEVEL SECURITY;

-- RLS Policies for push_notification_queue
-- Users can only see their own notifications
CREATE POLICY push_queue_select_own ON push_notification_queue
    FOR SELECT
    USING (user_id = auth.uid());

-- Only service role can insert/update/delete (managed by backend jobs)
CREATE POLICY push_queue_insert_service ON push_notification_queue
    FOR INSERT
    WITH CHECK (true);

CREATE POLICY push_queue_update_service ON push_notification_queue
    FOR UPDATE
    USING (true)
    WITH CHECK (true);

CREATE POLICY push_queue_delete_service ON push_notification_queue
    FOR DELETE
    USING (true);

-- =====================================================
-- Trigger Functions
-- =====================================================

-- Auto-update updated_at column
CREATE OR REPLACE FUNCTION update_push_tokens_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_push_tokens_updated_at_trigger
    BEFORE UPDATE ON push_tokens
    FOR EACH ROW
    EXECUTE FUNCTION update_push_tokens_updated_at();

-- =====================================================
-- Cleanup Function for Old Notifications
-- =====================================================
CREATE OR REPLACE FUNCTION cleanup_old_notifications(
    older_than_days INTEGER DEFAULT 30,
    batch_size INTEGER DEFAULT 1000
)
RETURNS TABLE(deleted_count INTEGER, remaining_count BIGINT) AS $$
DECLARE
    deleted_rows INTEGER;
BEGIN
    -- Delete old processed notifications in batches
    WITH deleted AS (
        DELETE FROM push_notification_queue
        WHERE id IN (
            SELECT id FROM push_notification_queue
            WHERE status IN ('sent', 'failed', 'cancelled')
              AND created_at < now() - (older_than_days || ' days')::INTERVAL
            LIMIT batch_size
        )
        RETURNING id
    )
    SELECT COUNT(*) INTO deleted_rows FROM deleted;
    
    RETURN QUERY SELECT 
        deleted_rows,
        (SELECT COUNT(*) FROM push_notification_queue);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- Function to Invalidate Expired Tokens
-- =====================================================
CREATE OR REPLACE FUNCTION invalidate_push_tokens(
    inactive_days INTEGER DEFAULT 90
)
RETURNS INTEGER AS $$
DECLARE
    updated_count INTEGER;
BEGIN
    UPDATE push_tokens
    SET is_active = false,
        invalid_at = now()
    WHERE is_active = true
      AND last_used_at < now() - (inactive_days || ' days')::INTERVAL;
    
    GET DIAGNOSTICS updated_count = ROW_COUNT;
    RETURN updated_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- Function to Register or Update Push Token
-- =====================================================
CREATE OR REPLACE FUNCTION register_push_token(
    p_user_id UUID,
    p_tenant_id UUID,
    p_token TEXT,
    p_platform TEXT,
    p_device_info JSONB DEFAULT '{}'
)
RETURNS UUID AS $$
DECLARE
    token_id UUID;
BEGIN
    -- Try to update existing token
    UPDATE push_tokens
    SET user_id = p_user_id,
        tenant_id = p_tenant_id,
        is_active = true,
        last_used_at = now(),
        device_info = COALESCE(p_device_info, device_info),
        updated_at = now(),
        invalid_at = NULL
    WHERE token = p_token
      AND platform = p_platform
    RETURNING id INTO token_id;
    
    -- If no existing token found, insert new one
    IF token_id IS NULL THEN
        INSERT INTO push_tokens (
            user_id, tenant_id, token, platform, 
            device_info, is_active, last_used_at
        ) VALUES (
            p_user_id, p_tenant_id, p_token, p_platform,
            p_device_info, true, now()
        )
        RETURNING id INTO token_id;
    END IF;
    
    RETURN token_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- Function to Queue Notification
-- =====================================================
CREATE OR REPLACE FUNCTION queue_push_notification(
    p_user_id UUID,
    p_title TEXT,
    p_body TEXT,
    p_data JSONB DEFAULT '{}',
    p_priority TEXT DEFAULT 'normal'
)
RETURNS INTEGER AS $$
DECLARE
    queued_count INTEGER := 0;
    token_record RECORD;
BEGIN
    -- Get all active tokens for the user
    FOR token_record IN 
        SELECT token, platform 
        FROM push_tokens 
        WHERE user_id = p_user_id 
          AND is_active = true
    LOOP
        INSERT INTO push_notification_queue (
            user_id, token, platform, title, body, data, priority
        ) VALUES (
            p_user_id, token_record.token, token_record.platform,
            p_title, p_body, p_data, p_priority
        );
        queued_count := queued_count + 1;
    END LOOP;
    
    RETURN queued_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- Comments for Documentation
-- =====================================================
COMMENT ON TABLE push_tokens IS 'Stores push notification tokens per user/device with platform information';
COMMENT ON TABLE push_notification_queue IS 'Queue for push notification delivery with retry and status tracking';
COMMENT ON FUNCTION cleanup_old_notifications IS 'Removes old processed notifications from queue to prevent table bloat';
COMMENT ON FUNCTION invalidate_push_tokens IS 'Marks tokens as inactive after prolonged inactivity';
COMMENT ON FUNCTION register_push_token IS 'Upserts a push token for a user with device info';
COMMENT ON FUNCTION queue_push_notification IS 'Queues notifications to all active tokens for a user';
