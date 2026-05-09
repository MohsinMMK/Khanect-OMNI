-- Drop triggers first
DROP TRIGGER IF EXISTS update_inventory_master_updated_at ON inventory_master;
DROP TRIGGER IF EXISTS update_reorder_rules_updated_at ON reorder_rules;
DROP TRIGGER IF EXISTS update_vendor_contracts_updated_at ON vendor_contracts;
DROP TRIGGER IF EXISTS update_purchase_requisitions_updated_at ON purchase_requisitions;
DROP TRIGGER IF EXISTS update_goods_receipt_notes_updated_at ON goods_receipt_notes;
DROP TRIGGER IF EXISTS update_expiry_alerts_updated_at ON expiry_alerts;
DROP TRIGGER IF EXISTS update_asset_tracking_updated_at ON asset_tracking;
DROP TRIGGER IF EXISTS update_indent_management_updated_at ON indent_management;
DROP TRIGGER IF EXISTS update_inventory_audits_updated_at ON inventory_audits;

-- Drop function
DROP FUNCTION IF EXISTS update_updated_at_column();

-- Drop RLS policies
DROP POLICY IF EXISTS tenant_isolation_policy ON inventory_master;
DROP POLICY IF EXISTS tenant_isolation_policy ON reorder_rules;
DROP POLICY IF EXISTS tenant_isolation_policy ON vendor_contracts;
DROP POLICY IF EXISTS tenant_isolation_policy ON purchase_requisitions;
DROP POLICY IF EXISTS tenant_isolation_policy ON goods_receipt_notes;
DROP POLICY IF EXISTS tenant_isolation_policy ON stock_valuations;
DROP POLICY IF EXISTS tenant_isolation_policy ON consumption_tracking;
DROP POLICY IF EXISTS tenant_isolation_policy ON expiry_alerts;
DROP POLICY IF EXISTS tenant_isolation_policy ON asset_tracking;
DROP POLICY IF EXISTS tenant_isolation_policy ON indent_management;
DROP POLICY IF EXISTS tenant_isolation_policy ON inventory_audits;
DROP POLICY IF EXISTS tenant_isolation_policy ON supply_chain_analytics;

-- Drop tables (order matters for FKs)
DROP TABLE IF EXISTS supply_chain_analytics;
DROP TABLE IF EXISTS inventory_audits;
DROP TABLE IF EXISTS indent_management;
DROP TABLE IF EXISTS asset_tracking;
DROP TABLE IF EXISTS expiry_alerts;
DROP TABLE IF EXISTS consumption_tracking;
DROP TABLE IF EXISTS stock_valuations;
DROP TABLE IF EXISTS goods_receipt_notes;
DROP TABLE IF EXISTS purchase_requisitions;
DROP TABLE IF EXISTS vendor_contracts;
DROP TABLE IF EXISTS reorder_rules;
DROP TABLE IF EXISTS inventory_master;