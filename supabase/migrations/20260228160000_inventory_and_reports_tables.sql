-- Migration: Inventory and Reports Tables
-- Phase 16: Inventory and Reporting Services

-- ============================================
-- Inventory Items Table
-- ============================================

CREATE TABLE IF NOT EXISTS inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    quantity INTEGER NOT NULL DEFAULT 0,
    unit VARCHAR(50) NOT NULL,
    reorder_point INTEGER NOT NULL DEFAULT 0,
    reorder_quantity INTEGER NOT NULL DEFAULT 0,
    location VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    unit_cost BIGINT, -- paisa for valuation
    supplier_id VARCHAR(100),
    supplier_name VARCHAR(255),
    expiry_date DATE,
    batch_number VARCHAR(100),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    idempotency_key VARCHAR(100),
    
    UNIQUE(tenant_id, sku),
    UNIQUE(tenant_id, idempotency_key)
);

-- Indexes for inventory
CREATE INDEX idx_inventory_tenant_id ON inventory(tenant_id);
CREATE INDEX idx_inventory_sku ON inventory(tenant_id, sku);
CREATE INDEX idx_inventory_category ON inventory(tenant_id, category);
CREATE INDEX idx_inventory_location ON inventory(tenant_id, location);
CREATE INDEX idx_inventory_status ON inventory(tenant_id, status);
CREATE INDEX idx_inventory_low_stock ON inventory(tenant_id, quantity, reorder_point) WHERE quantity <= reorder_point;
CREATE INDEX idx_inventory_is_active ON inventory(tenant_id, is_active);

-- ============================================
-- Stock Adjustments Table (Audit Trail)
-- ============================================

CREATE TABLE IF NOT EXISTS stock_adjustments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    inventory_id UUID NOT NULL REFERENCES inventory(id) ON DELETE CASCADE,
    previous_quantity INTEGER NOT NULL,
    new_quantity INTEGER NOT NULL,
    difference INTEGER NOT NULL,
    reason VARCHAR(50) NOT NULL,
    notes TEXT,
    reference_id VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_by UUID
);

-- Indexes for stock adjustments
CREATE INDEX idx_stock_adjustments_tenant_id ON stock_adjustments(tenant_id);
CREATE INDEX idx_stock_adjustments_inventory_id ON stock_adjustments(tenant_id, inventory_id);
CREATE INDEX idx_stock_adjustments_created_at ON stock_adjustments(tenant_id, created_at);
CREATE INDEX idx_stock_adjustments_reason ON stock_adjustments(tenant_id, reason);

-- ============================================
-- Reorder Alerts Table
-- ============================================

CREATE TABLE IF NOT EXISTS reorder_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    inventory_id UUID NOT NULL REFERENCES inventory(id) ON DELETE CASCADE,
    item_name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) NOT NULL,
    current_quantity INTEGER NOT NULL,
    reorder_point INTEGER NOT NULL,
    suggested_order_quantity INTEGER NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    acknowledged_by UUID
);

-- Partial unique index: only one pending alert per item per tenant
CREATE UNIQUE INDEX IF NOT EXISTS idx_reorder_alerts_unique_pending
  ON reorder_alerts(tenant_id, inventory_id)
  WHERE status = 'pending';

-- Indexes for reorder alerts
CREATE INDEX idx_reorder_alerts_tenant_id ON reorder_alerts(tenant_id);
CREATE INDEX idx_reorder_alerts_inventory_id ON reorder_alerts(tenant_id, inventory_id);
CREATE INDEX idx_reorder_alerts_status ON reorder_alerts(tenant_id, status);
CREATE INDEX idx_reorder_alerts_created_at ON reorder_alerts(tenant_id, created_at);

-- ============================================
-- Scheduled Reports Table
-- ============================================

CREATE TABLE IF NOT EXISTS scheduled_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    report_type VARCHAR(50) NOT NULL,
    format VARCHAR(20) NOT NULL DEFAULT 'json',
    schedule VARCHAR(100) NOT NULL, -- cron expression
    recipients TEXT[], -- array of email addresses
    parameters JSONB,
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_run_at TIMESTAMP WITH TIME ZONE,
    next_run_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_by UUID
);

-- Indexes for scheduled reports
CREATE INDEX idx_scheduled_reports_tenant_id ON scheduled_reports(tenant_id);
CREATE INDEX idx_scheduled_reports_is_active ON scheduled_reports(tenant_id, is_active);
CREATE INDEX idx_scheduled_reports_next_run ON scheduled_reports(tenant_id, next_run_at) WHERE is_active = true;

-- ============================================
-- Report History Table
-- ============================================

CREATE TABLE IF NOT EXISTS report_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    report_type VARCHAR(50) NOT NULL,
    format VARCHAR(20) NOT NULL,
    generated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    generated_by UUID,
    period_start DATE,
    period_end DATE,
    file_size BIGINT,
    file_path VARCHAR(500),
    expires_at TIMESTAMP WITH TIME ZONE
);

-- Indexes for report history
CREATE INDEX idx_report_history_tenant_id ON report_history(tenant_id);
CREATE INDEX idx_report_history_generated_at ON report_history(tenant_id, generated_at);
CREATE INDEX idx_report_history_type ON report_history(tenant_id, report_type);

-- ============================================
-- Report Jobs Table
-- ============================================

CREATE TABLE IF NOT EXISTS report_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scheduled_report_id UUID REFERENCES scheduled_reports(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    report_id UUID REFERENCES report_history(id) ON DELETE SET NULL
);

-- Indexes for report jobs
CREATE INDEX idx_report_jobs_tenant_id ON report_jobs(tenant_id);
CREATE INDEX idx_report_jobs_status ON report_jobs(tenant_id, status);
CREATE INDEX idx_report_jobs_scheduled_report ON report_jobs(scheduled_report_id);

-- ============================================
-- Enable RLS on new tables
-- ============================================

ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reorder_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE scheduled_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_jobs ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS Policies
-- ============================================

-- Inventory policies
DROP POLICY IF EXISTS "tenant_isolation_inventory" ON inventory;
CREATE POLICY "tenant_isolation_inventory" ON inventory
    USING (tenant_id = current_setting('app.current_tenant')::uuid)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::uuid);

-- Stock adjustments policies
DROP POLICY IF EXISTS "tenant_isolation_stock_adjustments" ON stock_adjustments;
CREATE POLICY "tenant_isolation_stock_adjustments" ON stock_adjustments
    USING (tenant_id = current_setting('app.current_tenant')::uuid)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::uuid);

-- Reorder alerts policies
DROP POLICY IF EXISTS "tenant_isolation_reorder_alerts" ON reorder_alerts;
CREATE POLICY "tenant_isolation_reorder_alerts" ON reorder_alerts
    USING (tenant_id = current_setting('app.current_tenant')::uuid)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::uuid);

-- Scheduled reports policies
DROP POLICY IF EXISTS "tenant_isolation_scheduled_reports" ON scheduled_reports;
CREATE POLICY "tenant_isolation_scheduled_reports" ON scheduled_reports
    USING (tenant_id = current_setting('app.current_tenant')::uuid)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::uuid);

-- Report history policies
DROP POLICY IF EXISTS "tenant_isolation_report_history" ON report_history;
CREATE POLICY "tenant_isolation_report_history" ON report_history
    USING (tenant_id = current_setting('app.current_tenant')::uuid);

-- Report jobs policies
DROP POLICY IF EXISTS "tenant_isolation_report_jobs" ON report_jobs;
CREATE POLICY "tenant_isolation_report_jobs" ON report_jobs
    USING (tenant_id = current_setting('app.current_tenant')::uuid)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::uuid);

-- ============================================
-- Triggers for updated_at
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_inventory_updated_at ON inventory;
CREATE TRIGGER update_inventory_updated_at
    BEFORE UPDATE ON inventory
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_scheduled_reports_updated_at ON scheduled_reports;
CREATE TRIGGER update_scheduled_reports_updated_at
    BEFORE UPDATE ON scheduled_reports
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Comments
-- ============================================

COMMENT ON TABLE inventory IS 'Inventory items with stock tracking per tenant';
COMMENT ON TABLE stock_adjustments IS 'Audit trail for all stock quantity changes';
COMMENT ON TABLE reorder_alerts IS 'Low stock alerts for items below reorder point';
COMMENT ON TABLE scheduled_reports IS 'Scheduled report configurations';
COMMENT ON TABLE report_history IS 'History of generated reports';
COMMENT ON TABLE report_jobs IS 'Execution log for scheduled reports';

COMMENT ON POLICY "tenant_isolation_inventory" ON inventory IS 'Isolates inventory data by tenant';
COMMENT ON POLICY "tenant_isolation_stock_adjustments" ON stock_adjustments IS 'Isolates stock adjustments by tenant';
COMMENT ON POLICY "tenant_isolation_reorder_alerts" ON reorder_alerts IS 'Isolates reorder alerts by tenant';
COMMENT ON POLICY "tenant_isolation_scheduled_reports" ON scheduled_reports IS 'Isolates scheduled reports by tenant';
COMMENT ON POLICY "tenant_isolation_report_history" ON report_history IS 'Isolates report history by tenant';
COMMENT ON POLICY "tenant_isolation_report_jobs" ON report_jobs IS 'Isolates report jobs by tenant';
