# v0.19 Wave 1 Subagent Launch

## W1: Migration Worker
Create `services/backend/inpatient/migrations/018_supply_chain.up.sql` and `.down.sql` with 12 tables for supply chain & inventory deep.

Tables:
1. supply_reorder_rules
2. supply_reorder_requests  
3. supply_vendor_contracts
4. supply_grn
5. supply_grn_items
6. supply_stock_valuation
7. supply_expiry_alerts
8. supply_expiring_items
9. supply_assets
10. supply_asset_maintenance
11. supply_warehouses
12. supply_inventory_adjustments

Requirements:
- All tables: tenant_id UUID NOT NULL, id UUID PRIMARY KEY DEFAULT gen_random_uuid(), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
- Tables with updated_at: add updated_at column
- ENABLE ROW LEVEL SECURITY for all tables
- RLS policies: tenant_isolation_policy USING (tenant_id = current_setting('app.current_tenant')::UUID)
- updated_at triggers
- Indexes on tenant_id

Read: services/backend/inpatient/migrations/017_analytics.up.sql for pattern.
Validate: `encore check --tests` in services/backend.

## W2: Types Worker
Create `services/backend/inpatient/types_supply_chain.go` with 12 structs + 12 response wrappers.
Read: services/backend/inpatient/types_analytics.go for pattern.
Validate: `go build ./...` in services/backend.

## W3: API Worker
Create `services/backend/inpatient/api_supply_chain.go` with 12 list endpoints.
Read: services/backend/inpatient/api_analytics.go for pattern.
Use rbac.PermSupplyView (added by W5).
Validate: `go build ./...` + `encore check --tests`.

## W4: Routes Worker
Create 12 lazy route files in apps/web-vite/app/routes/.
Domains: supply.reorder-rules, supply.reorder-requests, supply.vendor-contracts, supply.grn, supply.stock-valuation, supply.expiry-alerts, supply.expiring-items, supply.assets, supply.asset-maintenance, supply.warehouses, supply.inventory-adjustments
Read: apps/web-vite/app/routes/_authenticated._provider.analytics.revenue.lazy.tsx for pattern.
Validate: `tsc --noEmit` + `vp lint`.

## W5: Auth Worker
Update auth types, tuples, and RBAC permissions.
Files:
- apps/web-vite/app/lib/auth/types.ts
- apps/web-vite/app/lib/auth/tuples.ts
- services/backend/rbac/permissions.go
Read existing analytics auth pattern.
Validate: `go build ./...` + `tsc --noEmit`.
