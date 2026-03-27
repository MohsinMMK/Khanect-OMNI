# Plan 26-03b Summary — Admin Data-Layer Contracts (Billing, Compliance, Documents, Statistics) + Remaining Admin Routes

## Objective

Create data-layer contracts, query options, hooks, server functions, and the remaining 7 admin routes (billing, compliance, documents, analytics, statistics, ai-assistant, api-docs).

## Completed Tasks

### Task 1: Data-Layer Contracts and Hooks

Created 4 domain contracts, query options, hooks, and updated the data-layer exports:

| Domain | Files Created |
|--------|---------------|
| **Billing** | `packages/data-layer/src/contracts/billing.ts` - `BillingRecordSchema` with id, patientName, description, amount, status, createdAt |
| **Compliance** | `packages/data-layer/src/contracts/compliance.ts` - `ComplianceItemSchema` with id, category, title, status, lastChecked, dueDate |
| **Documents** | `packages/data-layer/src/contracts/documents.ts` - `DocumentSchema` with id, name, type, patientId, uploadedBy, createdAt, sizeBytes |
| **Statistics** | `packages/data-layer/src/contracts/statistics.ts` - `DashboardStatsSchema` with patientCount, appointmentsTodayCount, staffCount, revenueThisMonth |
| **Query Keys** | Updated `packages/data-layer/src/query/keys.ts` with billingKeys, complianceKeys, documentsKeys, statisticsKeys |
| **Runtime Types** | Updated `packages/data-layer/src/runtime/types.ts` with DataLayerRuntime extensions for all 4 domains |
| **Query Options** | Created `packages/data-layer/src/{billing,compliance,documents,statistics}/query-options.ts` |
| **Hooks** | Created `packages/data-layer/src/{billing,compliance,documents,statistics}/hooks.ts` with useSuspenseQuery |
| **Exports** | Updated `packages/data-layer/src/index.ts` with barrel exports for all new domains |

### Task 2: Server Functions and Admin Routes

Created 4 server function files, 4 server data helpers, and 14 route files (7 configs + 7 lazy components):

| Domain | Server Function | Data Helper | Route Files |
|--------|-----------------|-------------|-------------|
| **Billing** | `listBillingServerFn` | `fetchTenantBilling` | `billing.tsx`, `billing.lazy.tsx` |
| **Compliance** | `listComplianceServerFn` | `fetchTenantCompliance` | `compliance.tsx`, `compliance.lazy.tsx` |
| **Documents** | `listDocumentsServerFn` | `fetchTenantDocuments` | `documents.tsx`, `documents.lazy.tsx` |
| **Statistics** | `getDashboardStatsServerFn` | `fetchTenantDashboardStats` | `statistics.tsx`, `statistics.lazy.tsx` |
| **Analytics** | (reuses statistics) | (reuses statistics) | `analytics.tsx`, `analytics.lazy.tsx` |
| **AI Assistant** | None (interactive) | None | `ai-assistant.tsx`, `ai-assistant.lazy.tsx` |
| **API Docs** | None (static) | None | `api-docs.tsx`, `api-docs.lazy.tsx` |

## Architecture Patterns Applied

### D-08: Route Loaders with ensureQueryData

All data-driven routes use the `ensureQueryData` pattern in loaders:

```typescript
// billing.tsx
loader: async ({ context }) => {
  await context.queryClient.ensureQueryData(billingListQueryOptions)
}
```

### D-08: Lazy Components with useSuspenseQuery

All lazy components use `useSuspenseQuery` with the same query options:

```typescript
// billing.lazy.tsx
const { data } = useSuspenseQuery(billingListQueryOptions)
```

### Tenant Isolation

All server data helpers enforce tenant isolation:

```typescript
// billing-data.ts
.eq('tenant_id', ctx.tenantId)
```

## Verification

- ✅ Data-layer contracts follow Valibot schema patterns
- ✅ Query options use `queryOptions` from @tanstack/react-query
- ✅ Hooks use `useSuspenseQuery` for data fetching
- ✅ Server functions use `tenantFunctionMiddleware`
- ✅ Server data helpers scope queries with `.eq('tenant_id', ...)`
- ✅ All 5 data-driven routes use `ensureQueryData` + `useSuspenseQuery`
- ✅ 2 static/interactive routes (ai-assistant, api-docs) have no loaders
- ✅ Data-layer tests pass: `pnpm --filter @khanect/data-layer exec vitest run` (19 tests)

## Files Modified

```
packages/data-layer/src/contracts/billing.ts (new)
packages/data-layer/src/contracts/compliance.ts (new)
packages/data-layer/src/contracts/documents.ts (new)
packages/data-layer/src/contracts/statistics.ts (new)
packages/data-layer/src/billing/query-options.ts (new)
packages/data-layer/src/billing/hooks.ts (new)
packages/data-layer/src/compliance/query-options.ts (new)
packages/data-layer/src/compliance/hooks.ts (new)
packages/data-layer/src/documents/query-options.ts (new)
packages/data-layer/src/documents/hooks.ts (new)
packages/data-layer/src/statistics/query-options.ts (new)
packages/data-layer/src/statistics/hooks.ts (new)
packages/data-layer/src/query/keys.ts (updated)
packages/data-layer/src/runtime/types.ts (updated)
packages/data-layer/src/runtime/create-mobile-runtime.ts (updated)
packages/data-layer/src/index.ts (updated)
apps/web-vite/app/lib/server-fns/billing.ts (new)
apps/web-vite/app/lib/server-fns/compliance.ts (new)
apps/web-vite/app/lib/server-fns/documents.ts (new)
apps/web-vite/app/lib/server-fns/statistics.ts (new)
apps/web-vite/app/lib/server/billing-data.ts (new)
apps/web-vite/app/lib/server/compliance-data.ts (new)
apps/web-vite/app/lib/server/documents-data.ts (new)
apps/web-vite/app/lib/server/statistics-data.ts (new)
apps/web-vite/app/routes/_authenticated._admin.billing.tsx (new)
apps/web-vite/app/routes/_authenticated._admin.billing.lazy.tsx (new)
apps/web-vite/app/routes/_authenticated._admin.compliance.tsx (new)
apps/web-vite/app/routes/_authenticated._admin.compliance.lazy.tsx (new)
apps/web-vite/app/routes/_authenticated._admin.documents.tsx (new)
apps/web-vite/app/routes/_authenticated._admin.documents.lazy.tsx (new)
apps/web-vite/app/routes/_authenticated._admin.analytics.tsx (new)
apps/web-vite/app/routes/_authenticated._admin.analytics.lazy.tsx (new)
apps/web-vite/app/routes/_authenticated._admin.statistics.tsx (new)
apps/web-vite/app/routes/_authenticated._admin.statistics.lazy.tsx (new)
apps/web-vite/app/routes/_authenticated._admin.ai-assistant.tsx (new)
apps/web-vite/app/routes/_authenticated._admin.ai-assistant.lazy.tsx (new)
apps/web-vite/app/routes/_authenticated._admin.api-docs.tsx (new)
apps/web-vite/app/routes/_authenticated._admin.api-docs.lazy.tsx (new)
```

## Commits

1. `feat(data-layer): create billing, compliance, documents, statistics contracts and hooks`
2. `feat(web-vite): create billing, compliance, documents, statistics server functions`
3. `feat(web-vite): create billing, compliance, documents admin routes with ensureQueryData`
4. `feat(web-vite): create analytics and statistics admin routes`
5. `feat(web-vite): create ai-assistant and api-docs admin routes`

## Success Criteria

- [x] 4 domain contracts + query options + hooks in @khanect/data-layer
- [x] 4 server function files + 4 server data helpers
- [x] 14 route files (7 configs + 7 lazy)
- [x] Data-driven routes use ensureQueryData + useSuspenseQuery
- [x] `pnpm --filter @khanect/data-layer exec vitest run` passes

## Notes

- Pre-existing type errors in data-layer hooks.test.ts and web-vite runtime.test.ts are unrelated to this plan
- Route tree regeneration is handled automatically by TanStack Router plugin during dev/build
- AI-assistant and api-docs are placeholder routes for future functionality
