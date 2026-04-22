-- Migration: Mobile Sync Infrastructure
-- Description: Tables for file uploads, sync checkpoints, and soft-delete tracking
-- Created: 2026-02-23

-- =====================================================
-- Upload Sessions Table
-- Tracks chunked file uploads from mobile devices
-- =====================================================
CREATE TABLE IF NOT EXISTS upload_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- File metadata
    filename TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size BIGINT NOT NULL CHECK (size > 0),
    
    -- Chunk tracking
    chunks_total INTEGER NOT NULL CHECK (chunks_total > 0),
    chunks_received INTEGER NOT NULL DEFAULT 0 CHECK (chunks_received >= 0),
    
    -- Status and storage
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'uploading', 'completed', 'failed', 'cancelled')),
    storage_path TEXT,
    
    -- Additional metadata (JSONB for flexibility)
    metadata JSONB DEFAULT '{}',
    
    -- Timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    
    -- Constraint: chunks_received cannot exceed chunks_total
    CONSTRAINT chunks_received_check CHECK (chunks_received <= chunks_total)
);

-- Indexes for upload_sessions
CREATE INDEX IF NOT EXISTS idx_upload_sessions_tenant_id ON upload_sessions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_upload_sessions_user_id ON upload_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_upload_sessions_status ON upload_sessions(status);
CREATE INDEX IF NOT EXISTS idx_upload_sessions_created_at ON upload_sessions(created_at);
CREATE INDEX IF NOT EXISTS idx_upload_sessions_tenant_user ON upload_sessions(tenant_id, user_id);

-- Enable RLS
ALTER TABLE upload_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for upload_sessions
-- Users can only see their own uploads within their tenant
DROP POLICY IF EXISTS upload_sessions_select_own ON upload_sessions;
CREATE POLICY upload_sessions_select_own ON upload_sessions
    FOR SELECT
    USING (user_id = auth.uid());

DROP POLICY IF EXISTS upload_sessions_insert_own ON upload_sessions;
CREATE POLICY upload_sessions_insert_own ON upload_sessions
    FOR INSERT
    WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS upload_sessions_update_own ON upload_sessions;
CREATE POLICY upload_sessions_update_own ON upload_sessions
    FOR UPDATE
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS upload_sessions_delete_own ON upload_sessions;
CREATE POLICY upload_sessions_delete_own ON upload_sessions
    FOR DELETE
    USING (user_id = auth.uid());

-- =====================================================
-- Sync Checkpoints Table
-- Tracks last sync state for delta sync on mobile
-- =====================================================
CREATE TABLE IF NOT EXISTS sync_checkpoints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    device_id TEXT NOT NULL,
    
    -- Entity being synced (e.g., 'patients', 'appointments', 'tasks')
    entity TEXT NOT NULL,
    
    -- Last sync timestamp
    last_sync_at TIMESTAMPTZ,
    
    -- Cursor for pagination (opaque token)
    cursor TEXT,
    
    -- Timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    
    -- Unique constraint: one checkpoint per user/tenant/device/entity
    CONSTRAINT unique_user_device_entity UNIQUE (user_id, tenant_id, device_id, entity)
);

-- Indexes for sync_checkpoints
CREATE INDEX IF NOT EXISTS idx_sync_checkpoints_user_id ON sync_checkpoints(user_id);
CREATE INDEX IF NOT EXISTS idx_sync_checkpoints_tenant_id ON sync_checkpoints(tenant_id);
CREATE INDEX IF NOT EXISTS idx_sync_checkpoints_device_id ON sync_checkpoints(device_id);
CREATE INDEX IF NOT EXISTS idx_sync_checkpoints_entity ON sync_checkpoints(entity);
CREATE INDEX IF NOT EXISTS idx_sync_checkpoints_last_sync_at ON sync_checkpoints(last_sync_at);
CREATE INDEX IF NOT EXISTS idx_sync_checkpoints_tenant_user ON sync_checkpoints(tenant_id, user_id);

-- Enable RLS
ALTER TABLE sync_checkpoints ENABLE ROW LEVEL SECURITY;

-- RLS Policies for sync_checkpoints
-- Users can only see and manage their own sync checkpoints
DROP POLICY IF EXISTS sync_checkpoints_select_own ON sync_checkpoints;
CREATE POLICY sync_checkpoints_select_own ON sync_checkpoints
    FOR SELECT
    USING (user_id = auth.uid());

DROP POLICY IF EXISTS sync_checkpoints_insert_own ON sync_checkpoints;
CREATE POLICY sync_checkpoints_insert_own ON sync_checkpoints
    FOR INSERT
    WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS sync_checkpoints_update_own ON sync_checkpoints;
CREATE POLICY sync_checkpoints_update_own ON sync_checkpoints
    FOR UPDATE
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS sync_checkpoints_delete_own ON sync_checkpoints;
CREATE POLICY sync_checkpoints_delete_own ON sync_checkpoints
    FOR DELETE
    USING (user_id = auth.uid());

-- =====================================================
-- Patients Deleted Table
-- Tracks soft-deleted patients for sync purposes
-- =====================================================
CREATE TABLE IF NOT EXISTS patients_deleted (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    deleted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Indexes for patients_deleted
CREATE INDEX IF NOT EXISTS idx_patients_deleted_tenant_id ON patients_deleted(tenant_id);
CREATE INDEX IF NOT EXISTS idx_patients_deleted_deleted_at ON patients_deleted(deleted_at);
CREATE INDEX IF NOT EXISTS idx_patients_deleted_tenant_deleted_at ON patients_deleted(tenant_id, deleted_at);

-- Enable RLS
ALTER TABLE patients_deleted ENABLE ROW LEVEL SECURITY;

-- RLS Policies for patients_deleted
-- Users can only see deleted records within their tenant
DROP POLICY IF EXISTS patients_deleted_select_tenant ON patients_deleted;
CREATE POLICY patients_deleted_select_tenant ON patients_deleted
    FOR SELECT
    USING (
        tenant_id IN (
            SELECT tenant_id FROM profiles WHERE id = auth.uid()
        )
    );

-- Only system can insert deleted records (via trigger)
DROP POLICY IF EXISTS patients_deleted_insert_system ON patients_deleted;
CREATE POLICY patients_deleted_insert_system ON patients_deleted
    FOR INSERT
    WITH CHECK (
        tenant_id IN (
            SELECT tenant_id FROM profiles WHERE id = auth.uid()
        )
    );

-- =====================================================
-- Appointments Deleted Table
-- Tracks soft-deleted appointments for sync purposes
-- =====================================================
CREATE TABLE IF NOT EXISTS appointments_deleted (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    deleted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Indexes for appointments_deleted
CREATE INDEX IF NOT EXISTS idx_appointments_deleted_tenant_id ON appointments_deleted(tenant_id);
CREATE INDEX IF NOT EXISTS idx_appointments_deleted_deleted_at ON appointments_deleted(deleted_at);
CREATE INDEX IF NOT EXISTS idx_appointments_deleted_tenant_deleted_at ON appointments_deleted(tenant_id, deleted_at);

-- Enable RLS
ALTER TABLE appointments_deleted ENABLE ROW LEVEL SECURITY;

-- RLS Policies for appointments_deleted
-- Users can only see deleted records within their tenant
DROP POLICY IF EXISTS appointments_deleted_select_tenant ON appointments_deleted;
CREATE POLICY appointments_deleted_select_tenant ON appointments_deleted
    FOR SELECT
    USING (
        tenant_id IN (
            SELECT tenant_id FROM profiles WHERE id = auth.uid()
        )
    );

-- Only system can insert deleted records (via trigger)
DROP POLICY IF EXISTS appointments_deleted_insert_system ON appointments_deleted;
CREATE POLICY appointments_deleted_insert_system ON appointments_deleted
    FOR INSERT
    WITH CHECK (
        tenant_id IN (
            SELECT tenant_id FROM profiles WHERE id = auth.uid()
        )
    );

-- =====================================================
-- Trigger Functions for Auto-Updated Timestamps
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
DROP TRIGGER IF EXISTS update_upload_sessions_updated_at ON upload_sessions;
CREATE TRIGGER update_upload_sessions_updated_at
    BEFORE UPDATE ON upload_sessions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_sync_checkpoints_updated_at ON sync_checkpoints;
CREATE TRIGGER update_sync_checkpoints_updated_at
    BEFORE UPDATE ON sync_checkpoints
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- Function to Clean Up Stalled Upload Sessions
-- =====================================================
CREATE OR REPLACE FUNCTION cleanup_stalled_uploads(cutoff_hours INTEGER DEFAULT 24)
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM upload_sessions
    WHERE status IN ('pending', 'uploading')
      AND created_at < now() - (cutoff_hours || ' hours')::INTERVAL;
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- Comments for Documentation
-- =====================================================
COMMENT ON TABLE upload_sessions IS 'Tracks chunked file uploads from mobile devices with progress tracking';
COMMENT ON TABLE sync_checkpoints IS 'Stores delta sync state per user/device/entity for efficient mobile sync';
COMMENT ON TABLE patients_deleted IS 'Tombstone records for soft-deleted patients to support delta sync';
COMMENT ON TABLE appointments_deleted IS 'Tombstone records for soft-deleted appointments to support delta sync';
