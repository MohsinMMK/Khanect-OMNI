---
phase: 26-file-based-routing
plan: "03a"
type: execute
wave: 2
depends_on:
  - "26-01"
files_modified:
  - packages/data-layer/src/contracts/patients.ts
  - packages/data-layer/src/contracts/staff.ts
  - packages/data-layer/src/patients/query-options.ts
  - packages/data-layer/src/patients/hooks.ts
  - packages/data-layer/src/staff/query-options.ts
  - packages/data-layer/src/staff/hooks.ts
  - packages/data-layer/src/query/keys.ts
  - packages/data-layer/src/runtime/types.ts
  - packages/data-layer/src/index.ts
  - apps/web-vite/app/lib/server-fns/patients.ts
  - apps/web-vite/app/lib/server-fns/staff.ts
  - apps/web-vite/app/lib/server/patients-data.ts
  - apps/web-vite/app/lib/server/staff-data.ts
  - apps/web-vite/app/routes/_authenticated._admin.dashboard.tsx
  - apps/web-vite/app/routes/_authenticated._admin.dashboard.lazy.tsx
  - apps/web-vite/app/routes/_authenticated._admin.patients.tsx
  - apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx
  - apps/web-vite/app/routes/_authenticated._admin.patients.$id.tsx
  - apps/web-vite/app/routes/_authenticated._admin.patients.$id.lazy.tsx
  - apps/web-vite/app/routes/_authenticated._admin.patients.new.tsx
  - apps/web-vite/app/routes/_authenticated._admin.patients.new.lazy.tsx
  - apps/web-vite/app/routes/_authenticated._admin.schedule.tsx
  - apps/web-vite/app/routes/_authenticated._admin.schedule.lazy.tsx
  - apps/web-vite/app/routes/_authenticated._admin.settings.tsx
  - apps/web-vite/app/routes/_authenticated._admin.settings.lazy.tsx
  - apps/web-vite/app/routes/_authenticated._admin.staff.tsx
  - apps/web-vite/app/routes/_authenticated._admin.staff.lazy.tsx
autonomous: true
requirements:
  - ROUTE-01
must_haves:
  truths:
    - "Data-layer contracts exist for patients and staff domains with Valibot schemas"
    - "Query options and hooks follow the schedule domain pattern exactly"
    - "Route loaders use context.queryClient.ensureQueryData(queryOptions) per D-08"
    - "Lazy components use useSuspenseQuery with the same query options per D-08"
    - "Patient detail route validates $id param with Valibot"
    - "Schedule route reuses the existing schedule data-layer from Phase 25"
    - "All leaf routes use .lazy() code splitting"
  artifacts:
    - path: "packages/data-layer/src/contracts/patients.ts"
      provides: "Patient Valibot schemas and types"
      contains: "v.object"
    - path: "packages/data-layer/src/patients/query-options.ts"
      provides: "Patient TanStack Query option builders"
      contains: "queryOptions"
    - path: "packages/data-layer/src/patients/hooks.ts"
      provides: "Shared patient query hooks"
      contains: "useSuspenseQuery"
    - path: "apps/web-vite/app/lib/server-fns/patients.ts"
      provides: "Patient server functions with tenant middleware"
      contains: "tenantFunctionMiddleware"
    - path: "apps/web-vite/app/routes/_authenticated._admin.patients.tsx"
      provides: "Patients route with ensureQueryData loader"
      contains: "ensureQueryData"
  key_links:
    - from: "apps/web-vite/app/routes/_authenticated._admin.patients.tsx"
      to: "packages/data-layer/src/patients/query-options.ts"
      via: "loader calling ensureQueryData with query options"
      pattern: "ensureQueryData.*patientsListQueryOptions"
    - from: "apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx"
      to: "packages/data-layer/src/patients/hooks.ts"
      via: "component using useSuspenseQuery"
      pattern: "useSuspenseQuery"
---

<objective>
Create data-layer contracts, query options, hooks, server functions, and admin CRUD routes for patients, staff, schedule, settings, and dashboard.

Purpose: Per D-08 and D-10, every route needs full data migration through `@khanect/data-layer`. This plan creates the patients and staff domain contracts in the shared data-layer package, then builds 7 admin routes (dashboard, patients list/detail/new, schedule, staff, settings) that use `context.queryClient.ensureQueryData(queryOptions)` in loaders and `useSuspenseQuery` in components.

Output: 2 domain contracts + query-options + hooks in `@khanect/data-layer`, 2 server function files, 2 server data files, 7 route configs + 7 lazy components.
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
@.planning/phases/26-file-based-routing/26-UI-SPEC.md
@.planning/phases/26-file-based-routing/26-01-SUMMARY.md

<interfaces>
<!-- Phase 25 established data-layer patterns to follow EXACTLY -->

From packages/data-layer/src/contracts/schedule.ts (contract pattern):
```typescript
import * as v from 'valibot'
const UuidSchema = v.pipe(v.string(), v.uuid())
export const ScheduleEventSchema = v.object({ id: UuidSchema, ... })
export type ScheduleEvent = v.InferOutput<typeof ScheduleEventSchema>
```

From packages/data-layer/src/schedule/query-options.ts (query options pattern):
```typescript
import { queryOptions } from '@tanstack/react-query'
import { scheduleKeys } from '../query/keys.js'
import type { DataLayerRuntime, ScheduleWindowResult } from '../runtime/types.js'

export function scheduleWindowQueryOptions(runtime: DataLayerRuntime, input: ScheduleWindowInput) {
  return queryOptions<ScheduleWindowResult>({
    queryKey: scheduleKeys.window(input),
    queryFn: () => runtime.schedule.listWindow(input),
    staleTime: 30_000,
  })
}
```

From packages/data-layer/src/schedule/hooks.ts (hooks pattern):
```typescript
import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
export function useScheduleWindowQuery(runtime: DataLayerRuntime, input: ScheduleWindowInput) {
  return useQuery(scheduleWindowQueryOptions(runtime, input))
}
```

From packages/data-layer/src/query/keys.ts (key factory pattern):
```typescript
export const scheduleKeys = {
  all: ['schedule'] as const,
  window: (input) => [...scheduleKeys.all, 'window', input] as const,
}
```

From packages/data-layer/src/runtime/types.ts (runtime interface):
```typescript
export interface DataLayerRuntime {
  tenant: { getSession: () => Promise<TenantSession | null> }
  schedule: { listWindow, listFormOptions, setStatus }
}
```

Route loader pattern (per D-08, D-09 — MANDATORY):
```typescript
export const Route = createFileRoute('/_authenticated/_admin/patients')({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(
      patientsListQueryOptions(context.session)
    )
  },
})
```

Lazy component pattern (per D-08 — MANDATORY):
```typescript
import { useSuspenseQuery } from '@tanstack/react-query'
function PatientsPage() {
  const { session } = Route.useRouteContext()
  const { data } = useSuspenseQuery(patientsListQueryOptions(session))
  // render with data
}
```

Server function pattern (from schedule.ts):
```typescript
export const listScheduleWindowServerFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware])
  .handler(async ({ context }) => { ... })
```
</interfaces>
</context>

<tasks>

<task type="auto">
  <name>Task 1: Create patients and staff data-layer contracts, query options, and hooks</name>
  <files>
    packages/data-layer/src/contracts/patients.ts
    packages/data-layer/src/contracts/staff.ts
    packages/data-layer/src/patients/query-options.ts
    packages/data-layer/src/patients/hooks.ts
    packages/data-layer/src/staff/query-options.ts
    packages/data-layer/src/staff/hooks.ts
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
    apps/web/src/features/patients/lib/patientData.ts
  </read_first>
  <action>
Follow the EXACT pattern established by the schedule domain in Phase 25.

**contracts/patients.ts**: Valibot schemas for Patient domain:
```typescript
import * as v from 'valibot'
const UuidSchema = v.pipe(v.string(), v.uuid())

export const PatientSchema = v.object({
  id: UuidSchema,
  first_name: v.string(),
  last_name: v.string(),
  date_of_birth: v.optional(v.string()),
  gender: v.optional(v.string()),
  phone: v.optional(v.string()),
  email: v.optional(v.string()),
  abha_id: v.optional(v.string()),
  created_at: v.string(),
})
export type Patient = v.InferOutput<typeof PatientSchema>

export const PatientDetailSchema = v.intersect([PatientSchema, v.object({
  // additional detail fields loaded for single-patient view
  address: v.optional(v.string()),
  emergency_contact: v.optional(v.string()),
})])
export type PatientDetail = v.InferOutput<typeof PatientDetailSchema>
```

**contracts/staff.ts**: Valibot schemas for Staff domain:
```typescript
export const StaffMemberSchema = v.object({
  id: UuidSchema,
  first_name: v.string(),
  last_name: v.string(),
  email: v.string(),
  role: v.string(),
  role_override: v.optional(v.string()),
  created_at: v.string(),
})
export type StaffMember = v.InferOutput<typeof StaffMemberSchema>
```

**query/keys.ts**: Add patient and staff key factories alongside existing schedule/tenant keys:
```typescript
export const patientKeys = {
  all: ['patients'] as const,
  list: () => [...patientKeys.all, 'list'] as const,
  detail: (id: string) => [...patientKeys.all, 'detail', id] as const,
}
export const staffKeys = {
  all: ['staff'] as const,
  list: () => [...staffKeys.all, 'list'] as const,
}
```

**runtime/types.ts**: Extend `DataLayerRuntime` interface with patients and staff:
```typescript
export interface DataLayerRuntime {
  tenant: { ... }
  schedule: { ... }
  patients: {
    list: () => Promise<Patient[]>
    getById: (id: string) => Promise<PatientDetail>
  }
  staff: {
    list: () => Promise<StaffMember[]>
  }
}
```

**patients/query-options.ts**: Pure query option builders (no surface imports):
```typescript
export function patientsListQueryOptions(runtime: DataLayerRuntime) {
  return queryOptions<Patient[]>({
    queryKey: patientKeys.list(),
    queryFn: () => runtime.patients.list(),
    staleTime: 30_000,
  })
}
export function patientDetailQueryOptions(runtime: DataLayerRuntime, id: string) {
  return queryOptions<PatientDetail>({
    queryKey: patientKeys.detail(id),
    queryFn: () => runtime.patients.getById(id),
    staleTime: 30_000,
  })
}
```

**patients/hooks.ts**: Shared hooks using useSuspenseQuery:
```typescript
export function usePatientsListQuery(runtime: DataLayerRuntime) {
  return useSuspenseQuery(patientsListQueryOptions(runtime))
}
export function usePatientDetailQuery(runtime: DataLayerRuntime, id: string) {
  return useSuspenseQuery(patientDetailQueryOptions(runtime, id))
}
```

**staff/query-options.ts** and **staff/hooks.ts**: Same pattern for staff list.

**index.ts**: Add barrel exports for all new modules:
```typescript
export * from './contracts/patients.js'
export * from './contracts/staff.js'
export * from './patients/query-options.js'
export * from './patients/hooks.js'
export * from './staff/query-options.js'
export * from './staff/hooks.js'
```
  </action>
  <verify>
    <automated>cd "D:/Khanect OMNI" && pnpm --filter @khanect/data-layer exec vitest run 2>&1 | tail -15 && pnpm --filter @khanect/data-layer run typecheck 2>&1 | tail -10</automated>
  </verify>
  <done>Patients and staff contracts, query options, and hooks exist in @khanect/data-layer following the schedule domain pattern exactly. DataLayerRuntime extended. All exports wired. Data-layer tests and typecheck pass.</done>
</task>

<task type="auto">
  <name>Task 2: Create server functions, server data helpers, and 7 admin CRUD routes</name>
  <files>
    apps/web-vite/app/lib/server-fns/patients.ts
    apps/web-vite/app/lib/server-fns/staff.ts
    apps/web-vite/app/lib/server/patients-data.ts
    apps/web-vite/app/lib/server/staff-data.ts
    apps/web-vite/app/routes/_authenticated._admin.dashboard.tsx
    apps/web-vite/app/routes/_authenticated._admin.dashboard.lazy.tsx
    apps/web-vite/app/routes/_authenticated._admin.patients.tsx
    apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx
    apps/web-vite/app/routes/_authenticated._admin.patients.$id.tsx
    apps/web-vite/app/routes/_authenticated._admin.patients.$id.lazy.tsx
    apps/web-vite/app/routes/_authenticated._admin.patients.new.tsx
    apps/web-vite/app/routes/_authenticated._admin.patients.new.lazy.tsx
    apps/web-vite/app/routes/_authenticated._admin.schedule.tsx
    apps/web-vite/app/routes/_authenticated._admin.schedule.lazy.tsx
    apps/web-vite/app/routes/_authenticated._admin.settings.tsx
    apps/web-vite/app/routes/_authenticated._admin.settings.lazy.tsx
    apps/web-vite/app/routes/_authenticated._admin.staff.tsx
    apps/web-vite/app/routes/_authenticated._admin.staff.lazy.tsx
  </files>
  <read_first>
    apps/web-vite/app/lib/server-fns/schedule.ts
    apps/web-vite/app/lib/server/schedule-data.ts
    apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts
    apps/web-vite/app/lib/server-fns/middleware/audit.ts
    apps/web/src/features/patients/lib/patientData.ts
    apps/web/src/app/(dashboard)/dashboard/page.tsx
    apps/web/src/app/(dashboard)/patients/page.tsx
    apps/web/src/app/(dashboard)/patients/[id]/page.tsx
    apps/web/src/features/dashboard/components/DashboardOverview.tsx
  </read_first>
  <action>
Create server functions + server data helpers following the schedule.ts pattern, then 7 admin routes using the ensureQueryData + useSuspenseQuery pattern per D-08.

**Server functions (patients.ts, staff.ts):**
- `listPatientsServerFn` (GET) — middleware: `[tenantFunctionMiddleware]`
- `getPatientByIdServerFn` (GET) — input: `{ id: string }` validated with Valibot `v.object({ id: v.pipe(v.string(), v.uuid()) })`
- `listStaffServerFn` (GET) — middleware: `[tenantFunctionMiddleware]`

**Server data helpers (patients-data.ts, staff-data.ts):**
- `fetchTenantPatients(ctx)` — query `patients` table, `.eq('tenant_id', ctx.tenantId)`, select relevant columns, order by `first_name`, limit 500
- `fetchTenantPatientById(ctx, id)` — `.eq('tenant_id', tenantId).eq('id', id).single()`
- `fetchTenantStaff(ctx)` — query `profiles` table, `.eq('tenant_id', ctx.tenantId)`, select relevant columns, order by `first_name`, limit 300

All helpers: `createSupabaseServerClient()`, `if (!tenantId)` guard, `.eq('tenant_id', tenantId)`.

**Route loaders — MUST use ensureQueryData pattern (per D-08):**

Remove the old `_authenticated.dashboard.tsx` (at wrong nesting level — now `_authenticated._admin.dashboard.tsx`).

Each route config (eager file) follows this pattern:
```typescript
// _authenticated._admin.patients.tsx
import { createFileRoute } from '@tanstack/react-router'
import { patientsListQueryOptions } from '@khanect/data-layer'

export const Route = createFileRoute('/_authenticated/_admin/patients')({
  loader: async ({ context }) => {
    // Per D-08: prefetch via queryClient.ensureQueryData
    await context.queryClient.ensureQueryData(
      patientsListQueryOptions(context.webRuntime)
    )
  },
})
```

Each lazy component file uses useSuspenseQuery:
```typescript
// _authenticated._admin.patients.lazy.tsx
import { createLazyFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { patientsListQueryOptions } from '@khanect/data-layer'

export const Route = createLazyFileRoute('/_authenticated/_admin/patients')({
  component: PatientsPage,
})

function PatientsPage() {
  const { webRuntime } = Route.useRouteContext()
  const { data: patients } = useSuspenseQuery(patientsListQueryOptions(webRuntime))
  // render patient list table with Link to /patients/$id and /patients/new
}
```

NOTE: The `webRuntime` (a `DataLayerRuntime` adapter that wraps server functions) should be available from router context. If it doesn't exist yet, create a `createWebRuntime()` factory in `apps/web-vite/app/lib/runtime.ts` that wraps the server functions into the `DataLayerRuntime` interface and inject it into router context alongside `queryClient`. This bridges server functions to the shared data-layer interface.

**Per-route specifics:**

1. **dashboard** — Loader: `ensureQueryData(patientsListQueryOptions(...))` + `ensureQueryData(staffListQueryOptions(...))` (dashboard shows counts). Component uses useSuspenseQuery for both.

2. **patients** — Loader: `ensureQueryData(patientsListQueryOptions(...))`. Component: patient list table with Link to `/patients/$id` and `/patients/new`.

3. **patients.$id** — Params: validate `$id` with Valibot uuid. Loader: `ensureQueryData(patientDetailQueryOptions(runtime, id))`. Component: patient detail view using `useSuspenseQuery(patientDetailQueryOptions(runtime, id))`. Custom `errorComponent` using `RouteErrorCard`. staleTime: 30 seconds.

4. **patients.new** — No loader (creation form). Component: new patient form.

5. **schedule** — Loader: `ensureQueryData(scheduleWindowQueryOptions(runtime, { from, to }))` (reuse Phase 25 schedule query options). Component: `useSuspenseQuery(scheduleWindowQueryOptions(...))`. staleTime: 30 seconds.

6. **settings** — Loader: minimal (session from context). Component: settings form.

7. **staff** — Loader: `ensureQueryData(staffListQueryOptions(runtime))`. Component: `useSuspenseQuery(staffListQueryOptions(runtime))`.
  </action>
  <verify>
    <automated>cd "D:/Khanect OMNI" && ls apps/web-vite/app/routes/_authenticated._admin.dashboard.tsx apps/web-vite/app/routes/_authenticated._admin.patients.tsx apps/web-vite/app/routes/_authenticated._admin.patients.\$id.tsx apps/web-vite/app/routes/_authenticated._admin.schedule.tsx apps/web-vite/app/routes/_authenticated._admin.staff.tsx 2>&1 && grep -l "ensureQueryData" apps/web-vite/app/routes/_authenticated._admin.patients.tsx && grep -l "useSuspenseQuery" apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx && pnpm --filter @khanect/web-vite run typecheck 2>&1 | tail -10</automated>
  </verify>
  <done>7 admin CRUD routes created with ensureQueryData loaders and useSuspenseQuery components per D-08. Server functions use tenantFunctionMiddleware. Data-layer contracts wired through. Typecheck passes.</done>
</task>

</tasks>

<verification>
- Data-layer contracts for patients and staff in packages/data-layer/src/
- Query options and hooks follow schedule pattern with useSuspenseQuery
- DataLayerRuntime extended with patients and staff interfaces
- 2 server function files + 2 server data helpers
- 14 route files (7 configs + 7 lazy)
- ALL route loaders use `context.queryClient.ensureQueryData(queryOptions)` per D-08
- ALL lazy components use `useSuspenseQuery` per D-08
- `pnpm --filter @khanect/data-layer exec vitest run` passes
- `pnpm --filter @khanect/web-vite run typecheck` passes
</verification>

<success_criteria>
- Patients and staff domains fully represented in @khanect/data-layer
- 7 admin CRUD routes (dashboard, patients x3, schedule, staff, settings)
- ensureQueryData + useSuspenseQuery pattern used consistently
- Dynamic routes ($id) validate params with Valibot
</success_criteria>

<output>
After completion, create `.planning/phases/26-file-based-routing/26-03a-SUMMARY.md`
</output>
