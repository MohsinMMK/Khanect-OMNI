---
phase: 26-file-based-routing
plan: "03b"
type: execute
wave: 2
depends_on:
  - "26-01"
files_modified:
  - packages/data-layer/src/contracts/billing.ts
  - packages/data-layer/src/contracts/compliance.ts
  - packages/data-layer/src/contracts/documents.ts
  - packages/data-layer/src/contracts/statistics.ts
  - packages/data-layer/src/billing/query-options.ts
  - packages/data-layer/src/billing/hooks.ts
  - packages/data-layer/src/compliance/query-options.ts
  - packages/data-layer/src/compliance/hooks.ts
  - packages/data-layer/src/documents/query-options.ts
  - packages/data-layer/src/documents/hooks.ts
  - packages/data-layer/src/statistics/query-options.ts
  - packages/data-layer/src/statistics/hooks.ts
  - packages/data-layer/src/query/keys.ts
  - packages/data-layer/src/runtime/types.ts
  - packages/data-layer/src/index.ts
  - apps/web-vite/app/lib/server-fns/billing.ts
  - apps/web-vite/app/lib/server-fns/compliance.ts
  - apps/web-vite/app/lib/server-fns/documents.ts
  - apps/web-vite/app/lib/server-fns/statistics.ts
  - apps/web-vite/app/lib/server/billing-data.ts
  - apps/web-vite/app/lib/server/compliance-data.ts
  - apps/web-vite/app/lib/server/documents-data.ts
  - apps/web-vite/app/lib/server/statistics-data.ts
  - apps/web-vite/app/routes/_authenticated._admin.billing.tsx
  - apps/web-vite/app/routes/_authenticated._admin.billing.lazy.tsx
  - apps/web-vite/app/routes/_authenticated._admin.compliance.tsx
  - apps/web-vite/app/routes/_authenticated._admin.compliance.lazy.tsx
  - apps/web-vite/app/routes/_authenticated._admin.documents.tsx
  - apps/web-vite/app/routes/_authenticated._admin.documents.lazy.tsx
  - apps/web-vite/app/routes/_authenticated._admin.analytics.tsx
  - apps/web-vite/app/routes/_authenticated._admin.analytics.lazy.tsx
  - apps/web-vite/app/routes/_authenticated._admin.statistics.tsx
  - apps/web-vite/app/routes/_authenticated._admin.statistics.lazy.tsx
  - apps/web-vite/app/routes/_authenticated._admin.ai-assistant.tsx
  - apps/web-vite/app/routes/_authenticated._admin.ai-assistant.lazy.tsx
  - apps/web-vite/app/routes/_authenticated._admin.api-docs.tsx
  - apps/web-vite/app/routes/_authenticated._admin.api-docs.lazy.tsx
autonomous: true
requirements:
  - ROUTE-01
must_haves:
  truths:
    - "Data-layer contracts exist for billing, compliance, documents, and statistics domains"
    - "Route loaders use context.queryClient.ensureQueryData(queryOptions) per D-08"
    - "Lazy components use useSuspenseQuery with the same query options per D-08"
    - "All 7 remaining admin routes render within AppShell persona=admin"
    - "All leaf routes use .lazy() code splitting"
  artifacts:
    - path: "packages/data-layer/src/contracts/billing.ts"
      provides: "Billing Valibot schemas and types"
      contains: "v.object"
    - path: "packages/data-layer/src/billing/query-options.ts"
      provides: "Billing TanStack Query option builders"
      contains: "queryOptions"
    - path: "apps/web-vite/app/routes/_authenticated._admin.billing.tsx"
      provides: "Billing route with ensureQueryData loader"
      contains: "ensureQueryData"
    - path: "apps/web-vite/app/routes/_authenticated._admin.statistics.tsx"
      provides: "Statistics route with ensureQueryData loader"
      contains: "ensureQueryData"
  key_links:
    - from: "apps/web-vite/app/routes/_authenticated._admin.billing.tsx"
      to: "packages/data-layer/src/billing/query-options.ts"
      via: "loader calling ensureQueryData"
      pattern: "ensureQueryData.*billingListQueryOptions"
    - from: "apps/web-vite/app/routes/_authenticated._admin.compliance.lazy.tsx"
      to: "packages/data-layer/src/compliance/hooks.ts"
      via: "component using useSuspenseQuery"
      pattern: "useSuspenseQuery"
---

<objective>
Create data-layer contracts, query options, hooks, server functions, and the remaining 7 admin routes (billing, compliance, documents, analytics, statistics, ai-assistant, api-docs).

Purpose: Completes the admin route group by adding the remaining non-CRUD routes. Per D-08 and D-10, each route needs full data-layer contracts and the ensureQueryData + useSuspenseQuery pattern. AI-assistant and api-docs are interactive/static routes with no data loaders.

Output: 4 domain contracts + query-options + hooks in `@khanect/data-layer`, 4 server function files, 4 server data files, 7 route configs + 7 lazy components.
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/execute-plan.md
@~/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/phases/26-file-based-routing/26-CONTEXT.md
@.planning/phases/26-file-based-routing/26-RESEARCH.md
@.planning/phases/26-file-based-routing/26-01-SUMMARY.md

<interfaces>
<!-- Follow EXACTLY the same data-layer pattern from Plan 03a -->

Data-layer contract pattern (from contracts/schedule.ts):
```typescript
import * as v from 'valibot'
export const BillingRecordSchema = v.object({ id: v.pipe(v.string(), v.uuid()), ... })
export type BillingRecord = v.InferOutput<typeof BillingRecordSchema>
```

Query options pattern (from schedule/query-options.ts):
```typescript
export function billingListQueryOptions(runtime: DataLayerRuntime) {
  return queryOptions<BillingRecord[]>({
    queryKey: billingKeys.list(),
    queryFn: () => runtime.billing.list(),
    staleTime: 30_000,
  })
}
```

Route loader pattern (per D-08 — MANDATORY):
```typescript
loader: async ({ context }) => {
  await context.queryClient.ensureQueryData(billingListQueryOptions(context.webRuntime))
}
```

Lazy component pattern (per D-08 — MANDATORY):
```typescript
const { data } = useSuspenseQuery(billingListQueryOptions(webRuntime))
```
</interfaces>
</context>

<tasks>

<task type="auto">
  <name>Task 1: Create billing, compliance, documents, statistics data-layer contracts and hooks</name>
  <files>
    packages/data-layer/src/contracts/billing.ts
    packages/data-layer/src/contracts/compliance.ts
    packages/data-layer/src/contracts/documents.ts
    packages/data-layer/src/contracts/statistics.ts
    packages/data-layer/src/billing/query-options.ts
    packages/data-layer/src/billing/hooks.ts
    packages/data-layer/src/compliance/query-options.ts
    packages/data-layer/src/compliance/hooks.ts
    packages/data-layer/src/documents/query-options.ts
    packages/data-layer/src/documents/hooks.ts
    packages/data-layer/src/statistics/query-options.ts
    packages/data-layer/src/statistics/hooks.ts
    packages/data-layer/src/query/keys.ts
    packages/data-layer/src/runtime/types.ts
    packages/data-layer/src/index.ts
  </files>
  <read_first>
    packages/data-layer/src/contracts/schedule.ts
    packages/data-layer/src/schedule/query-options.ts
    packages/data-layer/src/schedule/hooks.ts
    packages/data-layer/src/query/keys.ts
    packages/data-layer/src/runtime/types.ts
    packages/data-layer/src/index.ts
    apps/web/src/features/billing/lib/billingData.ts
    apps/web/src/features/compliance/lib/complianceData.ts
    apps/web/src/features/documents/lib/documentData.ts
    apps/web/src/features/statistics/lib/statisticsData.ts
  </read_first>
  <action>
Create 4 domain contracts, query options, and hooks following the schedule domain pattern exactly.

**contracts/billing.ts**: `BillingRecordSchema` with fields: `id`, `patient_name`, `description`, `amount`, `status` (picklist: 'pending', 'paid', 'overdue', 'cancelled'), `created_at`. Type: `BillingRecord`.

**contracts/compliance.ts**: `ComplianceItemSchema` with fields: `id`, `category`, `title`, `status` (picklist: 'compliant', 'non_compliant', 'pending_review'), `last_checked`, `due_date`. Type: `ComplianceItem`.

**contracts/documents.ts**: `DocumentSchema` with fields: `id`, `name`, `type`, `patient_id` (optional), `uploaded_by`, `created_at`, `size_bytes`. Type: `Document`.

**contracts/statistics.ts**: `DashboardStatsSchema` with fields: `patient_count`, `appointments_today_count`, `staff_count`, `revenue_this_month` (optional). Type: `DashboardStats`.

**query/keys.ts**: Add key factories for billing, compliance, documents, statistics (alongside existing schedule, tenant, patient, staff keys from Plan 03a).

**runtime/types.ts**: Extend `DataLayerRuntime` with billing, compliance, documents, statistics interfaces (each with `list()` method returning the appropriate array type; statistics has `getOverview()` returning `DashboardStats`).

**{domain}/query-options.ts**: Pure query option builders for each domain. All use `queryOptions` from `@tanstack/react-query`.

**{domain}/hooks.ts**: Shared hooks using `useSuspenseQuery` for each domain.

**index.ts**: Add barrel exports for all 4 new domain modules.
  </action>
  <verify>
    <automated>cd "D:/Khanect OMNI" && pnpm --filter @khanect/data-layer exec vitest run 2>&1 | tail -15 && pnpm --filter @khanect/data-layer run typecheck 2>&1 | tail -10</automated>
  </verify>
  <done>Billing, compliance, documents, and statistics domains fully represented in @khanect/data-layer with contracts, query options, and hooks. DataLayerRuntime extended. All exports wired.</done>
</task>

<task type="auto">
  <name>Task 2: Create server functions and 7 remaining admin routes with ensureQueryData loaders</name>
  <files>
    apps/web-vite/app/lib/server-fns/billing.ts
    apps/web-vite/app/lib/server-fns/compliance.ts
    apps/web-vite/app/lib/server-fns/documents.ts
    apps/web-vite/app/lib/server-fns/statistics.ts
    apps/web-vite/app/lib/server/billing-data.ts
    apps/web-vite/app/lib/server/compliance-data.ts
    apps/web-vite/app/lib/server/documents-data.ts
    apps/web-vite/app/lib/server/statistics-data.ts
    apps/web-vite/app/routes/_authenticated._admin.billing.tsx
    apps/web-vite/app/routes/_authenticated._admin.billing.lazy.tsx
    apps/web-vite/app/routes/_authenticated._admin.compliance.tsx
    apps/web-vite/app/routes/_authenticated._admin.compliance.lazy.tsx
    apps/web-vite/app/routes/_authenticated._admin.documents.tsx
    apps/web-vite/app/routes/_authenticated._admin.documents.lazy.tsx
    apps/web-vite/app/routes/_authenticated._admin.analytics.tsx
    apps/web-vite/app/routes/_authenticated._admin.analytics.lazy.tsx
    apps/web-vite/app/routes/_authenticated._admin.statistics.tsx
    apps/web-vite/app/routes/_authenticated._admin.statistics.lazy.tsx
    apps/web-vite/app/routes/_authenticated._admin.ai-assistant.tsx
    apps/web-vite/app/routes/_authenticated._admin.ai-assistant.lazy.tsx
    apps/web-vite/app/routes/_authenticated._admin.api-docs.tsx
    apps/web-vite/app/routes/_authenticated._admin.api-docs.lazy.tsx
  </files>
  <read_first>
    apps/web-vite/app/lib/server-fns/schedule.ts
    apps/web-vite/app/lib/server/schedule-data.ts
    apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts
    apps/web/src/app/(dashboard)/billing/page.tsx
    apps/web/src/app/(dashboard)/compliance/page.tsx
    apps/web/src/features/billing/lib/billingData.ts
    apps/web/src/features/compliance/lib/complianceData.ts
  </read_first>
  <action>
Create 4 server function files + 4 server data helpers, then 7 route configs + 7 lazy components.

**Server functions** (each uses `[tenantFunctionMiddleware]`):
- `billing.ts`: `listBillingServerFn` (GET)
- `compliance.ts`: `listComplianceServerFn` (GET)
- `documents.ts`: `listDocumentsServerFn` (GET)
- `statistics.ts`: `getDashboardStatsServerFn` (GET)

**Server data helpers** (each uses `createSupabaseServerClient()`, checks `!tenantId`, scopes with `.eq('tenant_id', tenantId)`):
- `billing-data.ts`: `fetchTenantBilling(ctx)` — query billing/invoices table
- `compliance-data.ts`: `fetchTenantCompliance(ctx)` — query compliance items
- `documents-data.ts`: `fetchTenantDocuments(ctx)` — query documents table
- `statistics-data.ts`: `fetchTenantDashboardStats(ctx)` — aggregate counts

**Route configs — ALL use ensureQueryData pattern per D-08:**

1. **billing.tsx**: `loader: async ({ context }) => { await context.queryClient.ensureQueryData(billingListQueryOptions(context.webRuntime)) }`
   **billing.lazy.tsx**: `const { data } = useSuspenseQuery(billingListQueryOptions(webRuntime))`

2. **compliance.tsx**: Same pattern with `complianceListQueryOptions`
   **compliance.lazy.tsx**: `useSuspenseQuery(complianceListQueryOptions(webRuntime))`

3. **documents.tsx**: Same pattern with `documentsListQueryOptions`
   **documents.lazy.tsx**: `useSuspenseQuery(documentsListQueryOptions(webRuntime))`

4. **analytics.tsx**: Loader uses `statisticsOverviewQueryOptions` (analytics reuses stats data)
   **analytics.lazy.tsx**: `useSuspenseQuery(statisticsOverviewQueryOptions(webRuntime))`

5. **statistics.tsx**: Same as analytics — `statisticsOverviewQueryOptions`
   **statistics.lazy.tsx**: `useSuspenseQuery(statisticsOverviewQueryOptions(webRuntime))`

6. **ai-assistant.tsx**: No data loader (AI chat is interactive). Route config only.
   **ai-assistant.lazy.tsx**: AI assistant chat placeholder component.

7. **api-docs.tsx**: No data loader (static docs). Route config only.
   **api-docs.lazy.tsx**: API documentation placeholder component.

Note: ai-assistant and api-docs have no data to prefetch, so they don't use ensureQueryData. This is the correct exception — they are interactive/static pages, not data-driven.
  </action>
  <verify>
    <automated>cd "D:/Khanect OMNI" && ls apps/web-vite/app/routes/_authenticated._admin.billing.tsx apps/web-vite/app/routes/_authenticated._admin.compliance.tsx apps/web-vite/app/routes/_authenticated._admin.documents.tsx apps/web-vite/app/routes/_authenticated._admin.analytics.tsx apps/web-vite/app/routes/_authenticated._admin.statistics.tsx apps/web-vite/app/routes/_authenticated._admin.ai-assistant.tsx apps/web-vite/app/routes/_authenticated._admin.api-docs.tsx 2>&1 && grep -l "ensureQueryData" apps/web-vite/app/routes/_authenticated._admin.billing.tsx apps/web-vite/app/routes/_authenticated._admin.compliance.tsx apps/web-vite/app/routes/_authenticated._admin.statistics.tsx && pnpm --filter @khanect/web-vite run typecheck 2>&1 | tail -10</automated>
  </verify>
  <done>7 remaining admin routes created. 5 data-driven routes use ensureQueryData + useSuspenseQuery per D-08. 2 static routes (ai-assistant, api-docs) have no loader. All 14 admin routes now complete. Typecheck passes.</done>
</task>

</tasks>

<verification>
- 4 domain contracts + query options + hooks in @khanect/data-layer
- 4 server function files + 4 server data helpers
- 14 route files (7 configs + 7 lazy)
- Data-driven routes use ensureQueryData + useSuspenseQuery
- `pnpm --filter @khanect/data-layer exec vitest run` passes
- `pnpm --filter @khanect/web-vite run typecheck` passes
</verification>

<success_criteria>
- All 14 admin routes complete (7 from Plan 03a + 7 from this plan)
- Billing, compliance, documents, statistics domains in @khanect/data-layer
- ensureQueryData + useSuspenseQuery pattern consistent
</success_criteria>

<output>
After completion, create `.planning/phases/26-file-based-routing/26-03b-SUMMARY.md`
</output>
