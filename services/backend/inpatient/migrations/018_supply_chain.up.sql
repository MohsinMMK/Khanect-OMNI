-- v0.19 Supply Chain & Inventory Deep

-- 01 Inventory Master
CREATE TABLE IF NOT EXISTS inventory_master (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    item_code TEXT NOT NULL,
    item_name TEXT NOT NULL,
    category TEXT NOT NULL,
    sub_category TEXT,
    unit_of_measure TEXT NOT NULL,
    current_stock NUMERIC(12,2) NOT NULL DEFAULT 0,
    reorder_level NUMERIC(12,2) NOT NULL DEFAULT 0,
    reorder_quantity NUMERIC(12,2) NOT NULL DEFAULT 0,
    storage_location TEXT,
    barcode TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'discontinued')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Reorder Automation
CREATE TABLE IF NOT EXISTS reorder_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    inventory_item_id UUID NOT NULL REFERENCES inventory_master(id),
    min_stock_level NUMERIC(12,2) NOT NULL DEFAULT 0,
    max_stock_level NUMERIC(12,2) NOT NULL DEFAULT 0,
    reorder_point NUMERIC(12,2) NOT NULL DEFAULT 0,
    reorder_quantity NUMERIC(12,2) NOT NULL DEFAULT 0,
    lead_time_days INT NOT NULL DEFAULT 0,
    auto_reorder BOOLEAN NOT NULL DEFAULT FALSE,
    preferred_vendor_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Vendor Contracts
CREATE TABLE IF NOT EXISTS vendor_contracts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    vendor_name TEXT NOT NULL,
    vendor_code TEXT NOT NULL,
    contact_person TEXT,
    email TEXT,
    phone TEXT,
    address TEXT,
    contract_start DATE,
    contract_end DATE,
    payment_terms TEXT,
    delivery_terms TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Purchase Requisitions
CREATE TABLE IF NOT EXISTS purchase_requisitions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    pr_number TEXT NOT NULL,
    requested_by UUID NOT NULL,
    department TEXT,
    priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'approved', 'rejected', 'ordered')),
    total_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    required_date DATE,
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Goods Receipt Notes
CREATE TABLE IF NOT EXISTS goods_receipt_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    grn_number TEXT NOT NULL,
    po_reference TEXT,
    vendor_id UUID REFERENCES vendor_contracts(id),
    received_by UUID NOT NULL,
    receipt_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    total_items INT NOT NULL DEFAULT 0,
    total_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected', 'stored')),
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Stock Valuations
CREATE TABLE IF NOT EXISTS stock_valuations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    inventory_item_id UUID NOT NULL REFERENCES inventory_master(id),
    valuation_method TEXT NOT NULL DEFAULT 'fifo' CHECK (valuation_method IN ('fifo', 'lifo', 'weighted_average')),
    unit_cost NUMERIC(12,2) NOT NULL DEFAULT 0,
    total_value NUMERIC(14,2) NOT NULL DEFAULT 0,
    valuation_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Consumption Tracking
CREATE TABLE IF NOT EXISTS consumption_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    inventory_item_id UUID NOT NULL REFERENCES inventory_master(id),
    department TEXT,
    consumed_quantity NUMERIC(12,2) NOT NULL DEFAULT 0,
    consumed_by UUID,
    consumption_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reference_type TEXT,
    reference_id UUID,
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Expiry Alerts
CREATE TABLE IF NOT EXISTS expiry_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    inventory_item_id UUID NOT NULL REFERENCES inventory_master(id),
    batch_number TEXT,
    expiry_date DATE NOT NULL,
    alert_threshold_days INT NOT NULL DEFAULT 30,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'acknowledged', 'expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Asset Tracking
CREATE TABLE IF NOT EXISTS asset_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    asset_tag TEXT NOT NULL,
    asset_name TEXT NOT NULL,
    asset_category TEXT NOT NULL,
    serial_number TEXT,
    manufacturer TEXT,
    model TEXT,
    purchase_date DATE,
    warranty_expiry DATE,
    location TEXT,
    assigned_to UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'retired', 'lost')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Indent Management
CREATE TABLE IF NOT EXISTS indent_management (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    indent_number TEXT NOT NULL,
    requesting_department TEXT NOT NULL,
    requested_by UUID NOT NULL,
    priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'issued', 'partially_issued')),
    required_date DATE,
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Inventory Audits
CREATE TABLE IF NOT EXISTS inventory_audits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    audit_number TEXT NOT NULL,
    audit_type TEXT NOT NULL DEFAULT 'cycle_count' CHECK (audit_type IN ('cycle_count', 'full_audit', 'spot_check')),
    conducted_by UUID NOT NULL,
    audit_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    total_items INT NOT NULL DEFAULT 0,
    matched_items INT NOT NULL DEFAULT 0,
    discrepancy_items INT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'verified')),
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Supply Chain Analytics
CREATE TABLE IF NOT EXISTS supply_chain_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    metric_name TEXT NOT NULL,
    metric_value NUMERIC(14,2) NOT NULL DEFAULT 0,
    metric_unit TEXT,
    period TEXT NOT NULL,
    department TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_inventory_master_tenant ON inventory_master(tenant_id);
CREATE INDEX IF NOT EXISTS idx_reorder_rules_tenant ON reorder_rules(tenant_id);
CREATE INDEX IF NOT EXISTS idx_vendor_contracts_tenant ON vendor_contracts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_purchase_requisitions_tenant ON purchase_requisitions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_goods_receipt_notes_tenant ON goods_receipt_notes(tenant_id);
CREATE INDEX IF NOT EXISTS idx_stock_valuations_tenant ON stock_valuations(tenant_id);
CREATE INDEX IF NOT EXISTS idx_consumption_tracking_tenant ON consumption_tracking(tenant_id);
CREATE INDEX IF NOT EXISTS idx_expiry_alerts_tenant ON expiry_alerts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_asset_tracking_tenant ON asset_tracking(tenant_id);
CREATE INDEX IF NOT EXISTS idx_indent_management_tenant ON indent_management(tenant_id);
CREATE INDEX IF NOT EXISTS idx_inventory_audits_tenant ON inventory_audits(tenant_id);
CREATE INDEX IF NOT EXISTS idx_supply_chain_analytics_tenant ON supply_chain_analytics(tenant_id);

-- Enable Row Level Security
ALTER TABLE inventory_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE reorder_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_requisitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE goods_receipt_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_valuations ENABLE ROW LEVEL SECURITY;
ALTER TABLE consumption_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE expiry_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE asset_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE indent_management ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE supply_chain_analytics ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY tenant_isolation_policy ON inventory_master USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON reorder_rules USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON vendor_contracts USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON purchase_requisitions USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON goods_receipt_notes USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON stock_valuations USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON consumption_tracking USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON expiry_alerts USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON asset_tracking USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON indent_management USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON inventory_audits USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON supply_chain_analytics USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_inventory_master_updated_at BEFORE UPDATE ON inventory_master FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reorder_rules_updated_at BEFORE UPDATE ON reorder_rules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_vendor_contracts_updated_at BEFORE UPDATE ON vendor_contracts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_purchase_requisitions_updated_at BEFORE UPDATE ON purchase_requisitions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_goods_receipt_notes_updated_at BEFORE UPDATE ON goods_receipt_notes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_expiry_alerts_updated_at BEFORE UPDATE ON expiry_alerts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_asset_tracking_updated_at BEFORE UPDATE ON asset_tracking FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_indent_management_updated_at BEFORE UPDATE ON indent_management FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_inventory_audits_updated_at BEFORE UPDATE ON inventory_audits FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();