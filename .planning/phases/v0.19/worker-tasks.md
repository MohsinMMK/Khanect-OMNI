# v0.19 Worker Tasks

## W1: Migration Worker
Create `services/backend/inpatient/migrations/018_supply_chain.up.sql` and `.down.sql`.
12 tables:
1. supply_reorder_rules — reorder automation rules
2. supply_reorder_requests — auto-generated reorder requests
3. supply_vendor_contracts — vendor contracts with terms
4. supply_grn — goods receipt notes
5. supply_grn_items — GRN line items
6. supply_stock_valuation — stock valuation snapshots
7. supply_expiry_alerts — expiry alert configurations
8. supply_expiring_items — expiring items tracking
9. supply_assets — asset registry
10. supply_asset_maintenance — asset maintenance logs
11. supply_warehouses — warehouse/locations
12. supply_inventory_adjustments — stock adjustment records

Requirements:
- All tables: `tenant_id UUID NOT NULL`, `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`, `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- Tables with updated_at: add `updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- Add `ENABLE ROW LEVEL SECURITY` for all tables
- Add RLS policies: `CREATE POLICY tenant_isolation_policy ON table USING (tenant_id = current_setting('app.current_tenant')::UUID);`
- Add updated_at triggers for tables with updated_at
- Add indexes on tenant_id for all tables
- Reference columns should have FKs where appropriate

Validation: `encore check --tests` must pass.

## W2: Types Worker
Create `services/backend/inpatient/types_supply_chain.go`.
12 struct definitions + 12 response wrappers.
Pattern: follow `types_analytics.go` exactly.
Fields should match migration columns.
JSONB fields use `json.RawMessage`.
Nullable fields use pointers.

Validation: `go build ./...` must pass.

## W3: API Worker
Create `services/backend/inpatient/api_supply_chain.go`.
12 list endpoints following `api_analytics.go` pattern:
- Tenant scoping via `requireTenant(ctx)`
- RBAC: `rbac.PermSupplyView` (will be added by W4)
- Proper scan error propagation (return error, not silent skip)
- `rows.Err()` check after loop
- `defer rows.Close()`

Validation: `go build ./...` + `encore check --tests` must pass.

## W4: Routes Worker
Create 12 lazy route files at `apps/web-vite/app/routes/_authenticated._provider.supply.{domain}.lazy.tsx`.
Domains: reorder-rules, reorder-requests, vendor-contracts, grn, stock-valuation, expiry-alerts, expiring-items, assets, asset-maintenance, warehouses, inventory-adjustments

Pattern: follow existing analytics routes.
Each file exports a default component that renders a placeholder page.

Validation: `tsc --noEmit` + `vp lint` must pass.

## W5: Auth Worker
Update `apps/web-vite/app/lib/auth/types.ts` and `apps/web-vite/app/lib/auth/tuples.ts`.
Add `supply.read` and `supply.write` to the AuthorizationAction union.
Add corresponding OpenFGA tuples.

Also update `services/backend/rbac/permissions.go`:
Add `PermSupplyView` and `PermSupplyWrite` permissions.
Add to PermissionMatrix for Admin and Manager roles.

Validation: `go build ./...` + `tsc --noEmit` must pass.
