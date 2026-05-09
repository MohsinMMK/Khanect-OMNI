# v0.19 Worker Tasks

## W1: Migration Worker
Goal: Create migration 018_supply_chain with 12 tables
Files:
- Write: services/backend/inpatient/migrations/018_supply_chain.up.sql
- Write: services/backend/inpatient/migrations/018_supply_chain.down.sql
- Read: services/backend/inpatient/migrations/017_analytics.up.sql (for pattern)
Requirements:
1. 12 tables: inventory_master, reorder_rules, vendor_contracts, purchase_requisitions, goods_receipt_notes, stock_valuations, consumption_tracking, expiry_alerts, asset_tracking, indent_management, inventory_audits, supply_chain_analytics
2. All tables have tenant_id UUID NOT NULL
3. All tables have created_at TIMESTAMPTZ DEFAULT NOW()
4. Tables with updated_at get updated_at trigger
5. ENABLE ROW LEVEL SECURITY on all tables
6. RLS policy: tenant_isolation_policy
7. Indexes on tenant_id for all tables
8. Foreign keys where logical (e.g., reorder_rules.inventory_item_id -> inventory_master.id)

## W2: Types Worker
Goal: Create types_supply_chain.go with 12 struct definitions
Files:
- Write: services/backend/inpatient/types_supply_chain.go
- Read: services/backend/inpatient/types_analytics.go (for pattern)
Requirements:
1. 12 structs matching the 12 tables
2. Use json.RawMessage for JSONB fields
3. Use *Type for nullable fields
4. Response wrappers for each: XXXListResponse struct{ Data []XXX }

## W3: API Worker
Goal: Create api_supply_chain.go with 12 list endpoints
Files:
- Write: services/backend/inpatient/api_supply_chain.go
- Read: services/backend/inpatient/api_analytics.go (for pattern)
Requirements:
1. 12 list endpoints, one per domain
2. All use rbac.PermSupplyChainView (to be added)
3. Tenant scoping via requireTenant(ctx)
4. Proper scan error propagation (return on scan error)
5. Check rows.Err() after loop
6. Use sql.Null[T] for nullable fields

## W4: Routes Worker
Goal: Create 12 web route shells for supply chain
Files:
- Write: apps/web-vite/app/routes/_authenticated._provider.supply-chain.inventory.lazy.tsx
- Write: apps/web-vite/app/routes/_authenticated._provider.supply-chain.reorder.lazy.tsx
- Write: apps/web-vite/app/routes/_authenticated._provider.supply-chain.vendors.lazy.tsx
- Write: apps/web-vite/app/routes/_authenticated._provider.supply-chain.purchase.lazy.tsx
- Write: apps/web-vite/app/routes/_authenticated._provider.supply-chain.receipt.lazy.tsx
- Write: apps/web-vite/app/routes/_authenticated._provider.supply-chain.valuation.lazy.tsx
- Write: apps/web-vite/app/routes/_authenticated._provider.supply-chain.consumption.lazy.tsx
- Write: apps/web-vite/app/routes/_authenticated._provider.supply-chain.expiry.lazy.tsx
- Write: apps/web-vite/app/routes/_authenticated._provider.supply-chain.assets.lazy.tsx
- Write: apps/web-vite/app/routes/_authenticated._provider.supply-chain.indent.lazy.tsx
- Write: apps/web-vite/app/routes/_authenticated._provider.supply-chain.audits.lazy.tsx
- Write: apps/web-vite/app/routes/_authenticated._provider.supply-chain.analytics.lazy.tsx
- Read: apps/web-vite/app/routes/_authenticated._provider.analytics.executive.lazy.tsx (for pattern)
Requirements:
1. Each route imports createLazyFileRoute from @tanstack/react-router
2. Each route exports Route with component and pendingComponent
3. Each component is a simple placeholder page

## W5: Auth Worker
Goal: Add supply_chain.read and supply_chain.write auth types
Files:
- Edit: apps/web-vite/app/lib/auth/types.ts
- Edit: apps/web-vite/app/lib/auth/tuples.ts
- Read: apps/web-vite/app/lib/auth/types.ts (current)
- Read: apps/web-vite/app/lib/auth/tuples.ts (current)
Requirements:
1. Add "supply_chain.read" and "supply_chain.write" to AuthorizationAction union
2. Add supply_chain tuple builders in tuples.ts
3. Add PermSupplyChainView and PermSupplyChainWrite to rbac/permissions.go
