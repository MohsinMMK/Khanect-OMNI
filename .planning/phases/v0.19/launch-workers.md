# Launch v0.19 Wave 1 Workers

```typescript
subagent({
  tasks: [
    {
      agent: "worker",
      task: `Create supply chain migration.\n\nGoal: Create services/backend/inpatient/migrations/018_supply_chain.up.sql and .down.sql with 12 tables.\n\nTables:\n1. supply_reorder_rules\n2. supply_reorder_requests\n3. supply_vendor_contracts\n4. supply_grn\n5. supply_grn_items\n6. supply_stock_valuation\n7. supply_expiry_alerts\n8. supply_expiring_items\n9. supply_assets\n10. supply_asset_maintenance\n11. supply_warehouses\n12. supply_inventory_adjustments\n\nRequirements:\n- All tables: tenant_id UUID NOT NULL, id UUID PRIMARY KEY DEFAULT gen_random_uuid(), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()\n- Tables with updated_at: add updated_at column\n- ENABLE ROW LEVEL SECURITY for all tables\n- RLS policies: CREATE POLICY tenant_isolation_policy ON table USING (tenant_id = current_setting('app.current_tenant')::UUID)\n- updated_at triggers for tables with updated_at\n- Indexes on tenant_id for all tables\n\nRead reference: services/backend/inpatient/migrations/017_analytics.up.sql\n\nValidation: Run 'encore check --tests' in services/backend. Must pass.`,
      output: "wave1-migration.md"
    },
    {
      agent: "worker",
      task: `Create supply chain types.\n\nGoal: Create services/backend/inpatient/types_supply_chain.go with 12 struct definitions + 12 response wrappers.\n\nRead reference: services/backend/inpatient/types_analytics.go\n\nRequirements:\n- Match migration columns from 018_supply_chain.up.sql\n- JSONB fields use json.RawMessage (add encoding/json import)\n- Nullable fields use pointers\n- Response wrappers: TypeListResponse struct{ Data []Type }\n\nValidation: Run 'go build ./...' in services/backend. Must pass.`,
      output: "wave1-types.md"
    },
    {
      agent: "worker",
      task: `Create supply chain API.\n\nGoal: Create services/backend/inpatient/api_supply_chain.go with 12 list endpoints.\n\nRead reference: services/backend/inpatient/api_analytics.go\n\nRequirements:\n- 12 list endpoints, one per domain\n- Tenant scoping via requireTenant(ctx)\n- RBAC: rbac.PermSupplyView\n- Proper scan error propagation (return error, not silent skip)\n- rows.Err() check after loop\n- defer rows.Close()\n\nValidation: Run 'go build ./...' and 'encore check --tests' in services/backend. Must pass.`,
      output: "wave1-api.md"
    },
    {
      agent: "worker",
      task: `Create supply chain web routes.\n\nGoal: Create 12 lazy route files in apps/web-vite/app/routes/.\n\nDomains: supply.reorder-rules, supply.reorder-requests, supply.vendor-contracts, supply.grn, supply.stock-valuation, supply.expiry-alerts, supply.expiring-items, supply.assets, supply.asset-maintenance, supply.warehouses, supply.inventory-adjustments\n\nPattern: Follow existing analytics routes like _authenticated._provider.analytics.revenue.lazy.tsx\n\nEach file exports a default component rendering a placeholder page with the domain name.\n\nValidation: Run 'tsc --noEmit' and 'pnpm exec vp lint' in apps/web-vite. Must pass.`,
      output: "wave1-routes.md"
    },
    {
      agent: "worker",
      task: `Update auth for supply chain.\n\nGoal: Add supply.read and supply.write auth support.\n\nFiles:\n- apps/web-vite/app/lib/auth/types.ts — add 'supply.read' | 'supply.write' to AuthorizationAction\n- apps/web-vite/app/lib/auth/tuples.ts — add case handlers\n- services/backend/rbac/permissions.go — add PermSupplyView and PermSupplyWrite, add to PermissionMatrix for Admin and Manager\n\nRead references:\n- apps/web-vite/app/lib/auth/types.ts (see analytics.* pattern)\n- apps/web-vite/app/lib/auth/tuples.ts\n- services/backend/rbac/permissions.go\n\nValidation: Run 'go build ./...' in services/backend and 'tsc --noEmit' in apps/web-vite. Must pass.`,
      output: "wave1-auth.md"
    }
  ],
  worktree: true,
  concurrency: 5
})
```
