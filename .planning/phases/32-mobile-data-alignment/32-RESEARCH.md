# Phase 32: Mobile Data Alignment - Research

**Researched:** 2026-03-28
**Domain:** React Native / Expo, @khanect/data-layer, TanStack Query, WatermelonDB / AsyncStorage offline sync
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**D-01: Runtime Wiring — Wire Contract-Matching Domains + Explicit Stubs**
Wire 6 domains where contracts AND tRPC endpoints align: schedule (already done), patients, staff, billing, compliance, tenant. Keep explicit stubs for domains with no mobile backend usage: documents, statistics, fulfillment, facilities, ai.

**D-02: Offline Sync — Keep Both Layers (WatermelonDB + TanStack Query)**
WatermelonDB/AsyncStorage owns durable offline writes (sync queue, conflict resolution, optimistic entities). TanStack Query owns online read cache (deduplication, background refetch). Wire sync-flush events to trigger TQ cache invalidation.

**D-03: Missing Contracts — Add Tasks, Wards, Alerts; Skip Barcode Scan**
Create Valibot schemas, hooks, and runtime interface entries for tasks, wards, and alerts in `@khanect/data-layer`. Barcode scan stays as thin tRPC wrapper in staff `api.ts`.

**D-04: Legacy API Removal — Domain-by-Domain**
Migrate one domain at a time: wire data-layer → update call sites → delete `api.ts` section → verify. Schedule already done as proof.

Migration order:
1. patients (both apps use, contracts exist)
2. billing (patient app, needs contract shape alignment)
3. compliance (patient app, needs contract shape alignment)
4. tasks (staff app, new contract)
5. wards (staff app, new contract)
6. alerts (staff app, new contract)
7. clinical summary / notifications (patient app, may need new contracts)

### Claude's Discretion
- None specified — all major decisions are locked in D-01 through D-04.

### Deferred Ideas (OUT OF SCOPE)
- Barcode scan migration (stays as direct tRPC in staff app)
- Unifying patient app AsyncStorage vs staff app WatermelonDB storage backends
- Push notification registration (device-specific, not data-domain)
- New mobile screens or features
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| ALIGN-01 | Shared data access aligns web and mobile clients | `@khanect/data-layer` provides shared contracts and TanStack Query hooks; mobile runtime wiring extends `createMobileRuntime` for each domain; contract addition follows established Valibot pattern |
</phase_requirements>

---

## Summary

Phase 32 migrates both mobile apps from hand-rolled `api.ts` layers to `@khanect/data-layer` hooks and contracts. The infrastructure is already in place: `QueryProvider` uses `createDataLayerQueryClient()`, both runtime files call `createMobileRuntime()`, and `useScheduleWindowQuery` is the working reference pattern. The gap is that only the schedule domain is wired — all others return stubs.

The work splits into three streams: (1) extending `createMobileRuntime` to wire 5 additional domains (patients, staff, billing, compliance, and ensuring tenant is solid), (2) adding three new Valibot contracts to `@khanect/data-layer` (tasks, wards, alerts) following the existing 11-contract pattern verbatim, and (3) migrating `api.ts` call sites to use data-layer hooks domain-by-domain, fixing the recursive `setCachedPatient` bug in staff `api.ts:180` during the patient domain pass.

The key architectural constraint is that offline sync (WatermelonDB in staff app, AsyncStorage in patient app) must coexist with TanStack Query's online read cache. The integration point is one-directional: sync worker flush completes → `queryClient.invalidateQueries(domainKeys.all)`. TQ does not replace the sync queue; it replaces stale-data polling patterns in component `useEffect` hooks.

**Primary recommendation:** Follow D-04 migration order strictly. Each domain pass is: add/verify contract shape → wire `createMobileRuntime` dependency → replace `api.ts` call sites with hook → delete `api.ts` section → run test suite. The staff app recursive bug must be the very first code change in the patient domain pass.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@khanect/data-layer` | workspace | Shared contracts, hooks, runtime interface | Project-defined, Phase 25 deliverable |
| `valibot` | workspace | Contract schemas | Project decision D-03 (DATA-03 satisfied) |
| `@tanstack/react-query` | workspace | Read cache, deduplication, background refetch | Project decision, already in both QueryProviders |
| `@nozbe/watermelondb` | existing | Durable offline writes, staff app WatermelonDB tables | Already wired in staff app |
| `@react-native-async-storage/async-storage` | existing | Durable offline writes, patient app appointment repo | Already wired in patient app |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@trpc/react-query` | workspace | tRPC client (mobile) | Remains as transport layer injected into runtime deps |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Extend `createMobileRuntime` | Create separate per-app factories | D-01 locks shared factory; separate factories would duplicate the injection pattern |
| TanStack Persist plugin for offline | Keep WatermelonDB + AsyncStorage | D-02 locks dual-layer; TQ persistence only covers read cache, not mutation queue with retry/conflict resolution |

**Installation:** No new dependencies required. All libraries are already installed in the workspace.

---

## Architecture Patterns

### Recommended Project Structure (additions only)

```
packages/data-layer/src/
├── contracts/
│   ├── tasks.ts          # NEW — Task, TaskListInput, TaskListResult
│   ├── wards.ts          # NEW — WardSummary, WardListResult
│   └── alerts.ts         # NEW — Alert (staff), AlertListResult
├── tasks/
│   ├── query-options.ts  # NEW
│   └── hooks.ts          # NEW — useTasksListQuery
├── wards/
│   ├── query-options.ts  # NEW
│   └── hooks.ts          # NEW — useWardsListQuery
├── alerts/
│   ├── query-options.ts  # NEW
│   └── hooks.ts          # NEW — useAlertsListQuery
├── runtime/
│   ├── types.ts          # EXTEND — add tasks, wards, alerts to DataLayerRuntime
│   └── create-mobile-runtime.ts  # EXTEND — wire patients, staff, billing, compliance, tasks, wards, alerts
└── index.ts              # EXTEND — export new contracts/hooks

apps/mobile-staff/src/
├── lib/
│   ├── api.ts            # SHRINK domain-by-domain (tasks, wards, alerts removed)
│   └── data-layer/
│       └── runtime.ts    # EXTEND — inject tRPC deps for new wired domains
├── app/(tabs)/
│   ├── tasks.tsx         # MIGRATE — replace fetchTasks + useState with useSuspenseQuery
│   └── alerts.tsx        # MIGRATE — replace fetchAlerts + useState with useSuspenseQuery

apps/mobile-patient/src/
├── lib/
│   ├── api.ts            # SHRINK domain-by-domain (schedule already done; patients, billing, compliance removed)
│   ├── billing/
│   │   └── service.ts    # REMOVE after billing migration
│   └── compliance/
│       └── service.ts    # REMOVE after compliance migration
├── app/
│   ├── billing.tsx       # MIGRATE — replace getPatientBillingSummary with useBillingListQuery
│   └── compliance.tsx    # MIGRATE — replace getPatientComplianceSummary with useComplianceListQuery
```

### Pattern 1: Extending createMobileRuntime (established pattern)

**What:** Add a new domain to `MobileRuntimeDeps` interface and implement it in `createMobileRuntime`.
**When to use:** Every domain wired to live tRPC endpoints in D-01.

```typescript
// Source: packages/data-layer/src/runtime/create-mobile-runtime.ts (existing pattern)

// Step 1 — add to MobileRuntimeDeps interface
export interface MobileRuntimeDeps {
  // ... existing deps
  listPatients: (params: { ward_id?: string }) => Promise<{ data: PatientRow[]; total: number }>
  getPatientById: (params: { id: string }) => Promise<{ data: PatientDetailRow }>
}

// Step 2 — wire in returned object
patients: {
  async list(): Promise<PatientListResult> {
    const result = await deps.listPatients({})
    return { patients: result.data.map(mapPatient) }
  },
  async getById(id: string): Promise<PatientDetail> {
    const result = await deps.getPatientById({ id })
    return mapPatientDetail(result.data)
  },
},
```

### Pattern 2: Adding a New Contract (established pattern)

**What:** New Valibot schema file + types + parse helpers, following existing 11 contracts verbatim.
**When to use:** D-03 — tasks, wards, alerts.

```typescript
// Source: packages/data-layer/src/contracts/staff.ts (reference implementation)
import * as v from 'valibot'

const UuidSchema = v.pipe(v.string(), v.uuid())
const OptionalTextSchema = v.optional(v.pipe(v.string(), v.minLength(1)))

export const TaskStatusSchema = v.picklist([
  'pending', 'in_progress', 'completed', 'cancelled',
] as const)

export const TaskPrioritySchema = v.picklist([
  'low', 'medium', 'high', 'urgent',
] as const)

export const TaskSchema = v.object({
  id: UuidSchema,
  tenant_id: UuidSchema,
  assigned_to: UuidSchema,
  created_by: UuidSchema,
  title: v.pipe(v.string(), v.minLength(1)),
  description: OptionalTextSchema,
  priority: TaskPrioritySchema,
  status: TaskStatusSchema,
  due_at: OptionalTextSchema,
  completed_at: OptionalTextSchema,
  created_at: v.string(),
  updated_at: v.string(),
})

export const TaskListInputSchema = v.object({
  status: v.optional(v.array(TaskStatusSchema)),
  priority: v.optional(v.array(TaskPrioritySchema)),
})

export const parseTask = v.parser(TaskSchema)
export const safeParseTask = (input: unknown) => v.safeParse(TaskSchema, input)

export type Task = v.InferOutput<typeof TaskSchema>
export type TaskStatus = v.InferOutput<typeof TaskStatusSchema>
export type TaskPriority = v.InferOutput<typeof TaskPrioritySchema>
export type TaskListInput = v.InferOutput<typeof TaskListInputSchema>
```

### Pattern 3: Adding Query Keys + Query Options + Hook (established pattern)

**What:** Add key factory to `query/keys.ts`, create `domain/query-options.ts`, create `domain/hooks.ts`.
**When to use:** Every new contract in D-03.

```typescript
// In query/keys.ts — add:
export const taskKeys = {
  all: ['tasks'] as const,
  list: (input?: TaskListInput) => [...taskKeys.all, 'list', input] as const,
}

// In tasks/query-options.ts:
export function tasksListQueryOptions(runtime: DataLayerRuntime, input?: TaskListInput) {
  return queryOptions<TaskListResult>({
    queryKey: taskKeys.list(input),
    queryFn: () => runtime.tasks.list(input),
    staleTime: 30_000,
  })
}

// In tasks/hooks.ts:
export function useTasksListQuery(
  runtime: DataLayerRuntime,
  input?: TaskListInput,
): UseSuspenseQueryResult<TaskListResult> {
  return useSuspenseQuery(tasksListQueryOptions(runtime, input))
}
```

### Pattern 4: Replacing useEffect + useState with useSuspenseQuery (migration pattern)

**What:** Screens currently use `useState` + `useEffect` + manual loading state. Replace with `useSuspenseQuery`.
**When to use:** Every screen migrated in D-04.

```typescript
// BEFORE (tasks.tsx current pattern):
const [tasks, setTasks] = useState<Task[]>([]);
const [loading, setLoading] = useState(true);
useEffect(() => { loadTasks(); }, [filter]);

// AFTER (data-layer hook pattern, consistent with web routes):
// Wrap screen in Suspense boundary (already done at app shell level for web)
const { data } = useTasksListQuery(runtime, { status: filterStatuses })
// data.tasks is always available — no loading state needed in component
```

### Pattern 5: Sync-Flush → TQ Invalidation (integration pattern)

**What:** After offline sync worker flushes a batch, invalidate TQ queries so screens refresh from server.
**When to use:** D-02 — after wiring each domain's data-layer hook in screens that also have sync workers.

```typescript
// In sync worker completion handler (existing worker.ts pattern):
import { queryClient } from '../../components/providers/QueryProvider'
import { taskKeys } from '@khanect/data-layer'

// After successful flush of task sync items:
await queryClient.invalidateQueries({ queryKey: taskKeys.all })
```

**Caution:** `queryClient` must be exported from `QueryProvider` or passed via a context/singleton. The current `QueryProvider` in both apps uses `useState(() => createDataLayerQueryClient())` — the instance is not exported. This must be resolved before any sync→TQ invalidation can work. Approach: lift `queryClient` creation to a module-level singleton (consistent with web pattern).

### Pattern 6: Fixing the Recursive Bug (staff api.ts:180)

**What:** `setCachedPatient` calls itself — should call `patientDetailCache.set`.
**Fix:**

```typescript
// CURRENT (BUG — api.ts:180):
function setCachedPatient(id: string, detail: PatientDetail) {
  if (patientDetailCache.size >= PATIENT_CACHE_MAX) {
    const firstKey = patientDetailCache.keys().next().value;
    if (firstKey !== undefined) patientDetailCache.delete(firstKey);
  }
  setCachedPatient(id, detail); // <-- recursive call, infinite loop
}

// FIXED:
function setCachedPatient(id: string, detail: PatientDetail) {
  if (patientDetailCache.size >= PATIENT_CACHE_MAX) {
    const firstKey = patientDetailCache.keys().next().value;
    if (firstKey !== undefined) patientDetailCache.delete(firstKey);
  }
  patientDetailCache.set(id, detail); // <-- correct
}
```

This must be the first change in the patient domain migration pass (D-04 step 1).

### Anti-Patterns to Avoid

- **Migrating screens before the runtime domain is wired:** The hook will return stub empty arrays. Always wire `createMobileRuntime` first, then migrate call sites.
- **Deleting `api.ts` types before DB repositories are updated:** Staff `tasksRepository.ts`, `alertsRepository.ts`, and `scheduleRepository.ts` import types from `../../lib/api`. Move those types to data-layer contracts FIRST, then update repository imports, then delete `api.ts` section.
- **Replacing WatermelonDB with TQ persistence:** D-02 is locked. WatermelonDB in staff app has conflict resolution and retry logic that TQ's `persistQueryClient` does not provide.
- **Using `useQuery` instead of `useSuspenseQuery`:** Project convention (decisions from Plan 26) is `useSuspenseQuery` in all lazy components. Mobile screens should follow the same convention.
- **Adding new exports to `@khanect/data-layer` without updating `index.ts`:** Every new contract, hook, and query-options file must be re-exported from `packages/data-layer/src/index.ts`.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Deduplication and background refetch | Custom refresh intervals in `useEffect` | `staleTime: 30_000` in query options | TQ handles race conditions, deduplication, and background refetch reliably |
| Query key invalidation after sync | Custom event emitter | `queryClient.invalidateQueries(domainKeys.all)` | Already the TQ idiom; no separate pub/sub system needed |
| Valibot schema boilerplate | Generic factory | Follow existing contract file pattern verbatim | 11 contract files already establish the exact pattern; consistency is more important than abstraction |
| Type mapping between tRPC response and contract type | Separate normalizer files | Inline mapping functions in `createMobileRuntime` (same as `mapEvent` in schedule) | Keeps transport adaptation colocated with the factory; easier to test |

**Key insight:** The data-layer package pattern is deliberately repetitive-by-design. Each domain has the same 3-file structure (contracts, query-options, hooks). Resist any urge to generalize — consistency across 14+ domains is the goal.

---

## Common Pitfalls

### Pitfall 1: DB Repository Type Import Chain Breaks During Migration

**What goes wrong:** Staff `tasksRepository.ts` line 1: `import type { Task } from '../../lib/api'`. Deleting the `Task` type from `api.ts` before updating this import breaks the repo file compilation.
**Why it happens:** The migration removes types from `api.ts` that are still depended upon by WatermelonDB repository files.
**How to avoid:** Per D-04 — move types to data-layer contracts FIRST. Then update repository imports to `import type { Task } from '@khanect/data-layer'`. Then delete the `api.ts` section. Three-step order is mandatory.
**Warning signs:** TypeScript errors in repository files immediately after deleting an `api.ts` type export.

### Pitfall 2: Billing/Compliance Contract Shape Mismatch

**What goes wrong:** `mobile-patient` billing screen uses `BillingSummary` (invoices + payments + current_balance + total_invoiced + total_paid + summary text). The data-layer `BillingRecord` contract is a flat per-invoice record shape — no aggregated summary.
**Why it happens:** The data-layer contract was designed around the admin list view (web), not the patient summary endpoint.
**How to avoid:** For billing migration (D-04 step 2), either: (a) add a `BillingSummarySchema` to the billing contract that matches the `MobilePatientBillingSummaryResponse` shape from `@khanect/api-client`, or (b) add a `summary()` method to the billing runtime namespace alongside `list()`. Option (a) is simpler. Same applies to compliance — `ComplianceSummary` has a deeply nested structure (consent, dpdp, abdm sections) not matching `ComplianceItem`.
**Warning signs:** TypeScript errors in billing/compliance screens after wiring the hook — the screen expects `summary.current_balance` but the hook returns `BillingRecord[]`.

### Pitfall 3: queryClient Singleton Not Exported

**What goes wrong:** Sync worker cannot call `queryClient.invalidateQueries()` because `queryClient` is created inside the `QueryProvider` component via `useState`.
**Why it happens:** The current `QueryProvider` pattern encapsulates the client. This is fine for web (server-side creation is preferred), but sync workers are not React components.
**How to avoid:** Before wiring the sync → TQ invalidation (D-02), lift `createDataLayerQueryClient()` to a module-level singleton export:
```typescript
// apps/mobile-staff/src/lib/query-client.ts
import { createDataLayerQueryClient } from '@khanect/data-layer'
export const queryClient = createDataLayerQueryClient()
```
Then import it in `QueryProvider` and in sync workers.
**Warning signs:** `queryClient is not defined` or stale data after sync flush.

### Pitfall 4: Suspense Boundary Missing on Migrated Screens

**What goes wrong:** Switching from `useState + useEffect` to `useSuspenseQuery` requires a `<Suspense>` boundary above the component in the tree. If none exists, React throws.
**Why it happens:** `useSuspenseQuery` suspends the component while loading; without a boundary the error propagates to the root.
**How to avoid:** Check each screen's parent layout (`(tabs)/_layout.tsx`, `_layout.tsx`) for an existing `<Suspense>` boundary before migrating. If absent, add one. A simple fallback `<ActivityIndicator />` matches the current loading state behavior.
**Warning signs:** "A React component suspended while rendering, but no fallback UI was specified" error.

### Pitfall 5: WatermelonDB alert/task cache stale after TQ hook adoption

**What goes wrong:** After migrating alerts/tasks screens to `useAlertsListQuery` / `useTasksListQuery`, the WatermelonDB cache (in-memory + persisted) and the TQ cache can diverge: WatermelonDB gets updated by the sync worker, but TQ doesn't know.
**Why it happens:** TQ's `queryFn` calls `runtime.alerts.list()` which calls `listAlerts()` from `alertsRepository.ts` (WatermelonDB). TQ caches the result for 30s. The sync worker may update WatermelonDB within that window. Without invalidation, the screen shows stale data until staleTime expires.
**How to avoid:** Wire the `queryClient.invalidateQueries({ queryKey: alertKeys.all })` call in the sync worker's `replaceAlerts` completion path (Pitfall 3 solution is prerequisite).
**Warning signs:** Alerts/tasks screen shows old data immediately after a sync flush, refreshes only after 30 seconds.

---

## Code Examples

### Verified — Existing schedule domain runtime wiring (reference for all new domains)

```typescript
// Source: packages/data-layer/src/runtime/create-mobile-runtime.ts
schedule: {
  async listWindow(input: ScheduleWindowInput): Promise<ScheduleWindowResult> {
    const result = await deps.listEvents({
      from: input.from,
      to: input.to,
      provider_id: input.providerId,
      patient_id: input.patientId,
    })
    const rows = deps.eventFilter ? result.data.filter(deps.eventFilter) : result.data
    return { events: rows.map(mapEvent) }
  },
  async listFormOptions(_tenantId: string): Promise<ScheduleFormOptions> {
    return { patients: [], providers: [] }
  },
  async setStatus(input: ScheduleSetStatusInput): Promise<ScheduleEvent> {
    const result = await deps.setEventStatus({ id: input.id, status: input.status })
    return { id: result.data.id ?? input.id, ... }
  },
},
```

### Verified — Existing runtime.ts call sites (reference for new domain deps injection)

```typescript
// Source: apps/mobile-staff/src/lib/data-layer/runtime.ts (current)
export function createMobileStaffRuntime(): DataLayerRuntime {
  return createMobileRuntime({
    auth: supabase.auth,
    getTenantId,
    defaultRole: 'staff',
    listEvents: (params) => mobileStaffTrpcClient.mobile.schedule.events.list.query(params),
    setEventStatus: (params) => mobileStaffTrpcClient.mobile.schedule.events.setStatus.mutate(params),
  })
}
// NEW domains will add:
//   listTasks: (params) => mobileStaffTrpcClient.mobile.tasks.list.query(params),
//   updateTaskStatus: (params) => mobileStaffTrpcClient.mobile.tasks.update.mutate(params),
//   listAlerts: () => mobileStaffTrpcClient.mobile.alerts.list.query({}),
//   listWards: () => mobileStaffTrpcClient.mobile.wards.list.query({}),
//   listPatients: (params) => mobileStaffTrpcClient.mobile.patients.list.query(params),
//   getPatientById: (params) => mobileStaffTrpcClient.mobile.patients.get.query(params),
```

### Verified — DB repository type import path (must update during migration)

```typescript
// Source: apps/mobile-staff/src/db/repositories/tasksRepository.ts line 1
import type { Task } from '../../lib/api';     // BEFORE migration
import type { Task } from '@khanect/data-layer'; // AFTER migration (once TaskSchema added to contracts)
```

### Verified — Existing test mock runtime shape (must extend for new domains)

```typescript
// Source: packages/data-layer/src/__tests__/hooks.test.ts
// All new domains (tasks, wards, alerts) need entries in mockRuntime
const mockRuntime = {
  // ... existing
  tasks: {
    list: vi.fn().mockResolvedValue({ tasks: [], total: 0 }),
  },
  wards: {
    list: vi.fn().mockResolvedValue({ wards: [], totalBeds: 0, occupiedBeds: 0, availableBeds: 0 }),
  },
  alerts: {
    list: vi.fn().mockResolvedValue({ alerts: [], total: 0 }),
  },
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `useEffect` + `useState` + manual loading state in screens | `useSuspenseQuery` + `<Suspense>` boundary | Phase 26 established this pattern for web | Mobile screens should follow the same pattern post-migration |
| Direct tRPC client calls in component files | Injected runtime interface via `createMobileRuntime` | Phase 25 established `DataLayerRuntime` | Runtime is testable without mocking tRPC; screens only depend on the hook |
| Zod schemas | Valibot schemas in data-layer contracts | Phase 25 (DATA-03 complete) | All new contracts must use Valibot only — no Zod anywhere in `@khanect/data-layer` |

**Deprecated/outdated:**
- `import type { Task } from '../../lib/api'` in repository files: deprecated by Phase 32. Types move to `@khanect/data-layer` contracts.
- `useEffect` + `fetchXxx()` + `setXxx()` pattern in screens: deprecated by Phase 32. Replace with `useSuspenseQuery`.

---

## Open Questions

1. **Billing and compliance contract shape strategy**
   - What we know: `BillingSummary` (mobile) has `current_balance`, `total_invoiced`, `total_paid`, nested `invoices[]` and `payments[]`. Data-layer `BillingRecord` is a flat per-invoice type.
   - What's unclear: Should we (a) add a `BillingSummarySchema` to `contracts/billing.ts`, (b) add a new `contracts/billing-summary.ts`, or (c) add a `summary(patientId)` method to the billing runtime namespace? All are valid.
   - Recommendation: Option (a) — add `BillingSummarySchema` to `contracts/billing.ts` and a `summary(patientId)` method to the billing runtime. This keeps summary and record types colocated. Same for compliance.

2. **Suspense boundary placement in Expo Router layouts**
   - What we know: `(tabs)/_layout.tsx` in both apps does not currently wrap with `<Suspense>`. Existing screens manage their own loading state.
   - What's unclear: Whether per-screen `<Suspense>` wrappers or a single layout-level wrapper is preferred for this codebase.
   - Recommendation: Per-screen wrappers are safer for the migration (no blast radius if one screen's query fails), consistent with incremental D-04 approach. Add layout-level Suspense only when all screens in a layout are migrated.

3. **tRPC endpoint availability for wards**
   - What we know: `mobileStaffTrpcClient.mobile.wards.list.query({})` is called in current `api.ts` and it returns `{ data: WardSummary[], totalBeds, occupiedBeds, availableBeds }`.
   - What's unclear: Whether the tRPC router endpoint `mobile.wards.list` is fully implemented on the backend or partially stubbed.
   - Recommendation: The `api.ts` already calls it and normalizes the result, so the endpoint must exist. Wire it as-is; if it returns empty data, the stub behavior is identical to the current stub.

---

## Environment Availability

Step 2.6: SKIPPED (this phase is purely code changes within the existing monorepo; no external tools, databases, or CLI utilities beyond what's already installed are required).

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest (existing, both apps + data-layer) |
| Config file | `apps/mobile-patient/vitest.config.ts`, `apps/mobile-staff/vitest.config.ts`, `packages/data-layer/vitest.config.ts` |
| Quick run command | `pnpm --filter @khanect/mobile-patient exec vitest run` |
| Full suite command | `pnpm nx run-many -t test --projects=mobile-patient,mobile-staff,data-layer` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| ALIGN-01 | New contracts (tasks, wards, alerts) parse valid data correctly | unit | `pnpm --filter @khanect/data-layer exec vitest run src/__tests__/contracts.test.ts -x` | ✅ (extend existing) |
| ALIGN-01 | New hooks (useTasksListQuery, useWardsListQuery, useAlertsListQuery) call correct runtime methods | unit | `pnpm --filter @khanect/data-layer exec vitest run src/__tests__/hooks.test.ts -x` | ✅ (extend existing) |
| ALIGN-01 | `createMobileRuntime` patients domain returns mapped PatientListResult | unit | `pnpm --filter @khanect/data-layer exec vitest run -x` | ❌ Wave 0 |
| ALIGN-01 | Staff `setCachedPatient` bug: recursive call replaced with `patientDetailCache.set` | unit | `pnpm --filter @khanect/mobile-staff exec vitest run -x` | ❌ Wave 0 |
| ALIGN-01 | Sync worker flush → TQ invalidation: `queryClient.invalidateQueries` called after `replaceAlerts` | unit | `pnpm --filter @khanect/mobile-staff exec vitest run src/lib/sync/__tests__/worker.test.ts -x` | ✅ (extend existing) |

### Sampling Rate

- **Per task commit:** `pnpm nx run-many -t typecheck --projects=data-layer,mobile-patient,mobile-staff`
- **Per wave merge:** `pnpm nx run-many -t test --projects=data-layer,mobile-patient,mobile-staff`
- **Phase gate:** All 3 project test suites green before `/gsd:verify-work`

### Wave 0 Gaps

- [ ] `packages/data-layer/src/__tests__/create-mobile-runtime.test.ts` — covers new domain wiring in `createMobileRuntime` (patients, staff, billing, compliance, tasks, wards, alerts)
- [ ] `apps/mobile-staff/src/lib/__tests__/setCachedPatient.test.ts` or extension of existing test files — covers recursive bug fix
- [ ] Both test files should follow the existing `vi.fn().mockResolvedValue()` pattern from `hooks.test.ts`

*(Existing `hooks.test.ts` and `contracts.test.ts` cover the contract parse/hook shape tests after extension.)*

---

## Sources

### Primary (HIGH confidence)
- Direct code inspection: `packages/data-layer/src/runtime/create-mobile-runtime.ts` — confirmed wired domains, stub pattern
- Direct code inspection: `packages/data-layer/src/runtime/types.ts` — confirmed `DataLayerRuntime` interface shape
- Direct code inspection: `apps/mobile-staff/src/lib/api.ts` — confirmed recursive bug at line 180, all domain shapes
- Direct code inspection: `apps/mobile-patient/src/lib/api.ts` — confirmed domain coverage, schedule already migrated
- Direct code inspection: `packages/data-layer/src/contracts/*.ts` — confirmed Valibot-only pattern, 11 existing contracts
- Direct code inspection: `packages/data-layer/src/index.ts` — confirmed export pattern
- Direct code inspection: `apps/mobile-staff/src/db/repositories/tasksRepository.ts` — confirmed type import dependency chain
- Direct code inspection: `apps/mobile-staff/src/db/repositories/alertsRepository.ts` — confirmed WatermelonDB replace-pattern for alerts
- Direct code inspection: `apps/mobile-staff/src/db/schema.ts` — confirmed 4 tables: tasks, alerts, schedule_events, sync_queue
- Direct code inspection: `apps/mobile-patient/src/lib/billing/service.ts` — confirmed `billingSummary` endpoint shape mismatch
- Direct code inspection: `apps/mobile-patient/src/lib/compliance/service.ts` — confirmed `compliance.summary` endpoint shape mismatch

### Secondary (MEDIUM confidence)
- CONTEXT.md: All 4 locked decisions (D-01 through D-04) — verified against code

### Tertiary (LOW confidence)
- tRPC `mobile.wards.list` backend implementation completeness — inferred from `api.ts` usage, not verified in router source

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all libraries already installed; no new dependencies
- Architecture: HIGH — patterns verified against existing code in the same package
- Pitfalls: HIGH — all pitfalls derived from concrete code evidence (import chains, WatermelonDB hydrate pattern, QueryProvider encapsulation, bug at api.ts:180)
- Missing contract shapes: HIGH — billing/compliance mismatch is concrete and quantified

**Research date:** 2026-03-28
**Valid until:** 2026-04-28 (stable patterns; only risk is if tRPC mobile router is significantly changed)
