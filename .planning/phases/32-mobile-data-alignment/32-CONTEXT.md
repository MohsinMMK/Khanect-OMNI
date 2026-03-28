# Phase 32: Mobile Data Alignment - Context

**Gathered:** 2026-03-28
**Status:** Ready for planning

<domain>
## Phase Boundary

Align the mobile apps with `@khanect/data-layer` for the mobile-backed domains that actually exist today, so mobile read paths stop depending on broad hand-rolled `api.ts` wrappers.

**In Scope:**
- Extend `@khanect/data-layer` for the missing mobile domains: tasks, wards, alerts
- Extend existing shared contracts where the current mobile shape is richer than the web-first contract
- Add mobile summary variants for billing and compliance
- Wire `createMobileRuntime()` and both Expo apps to the real mobile transport surface
- Migrate mobile patient billing/compliance reads to shared hooks
- Migrate mobile staff rounds/tasks/alerts/patient-detail reads to shared hooks
- Keep offline write layers intact and invalidate TanStack Query caches after sync completion
- Remove or isolate the migrated read sections from legacy mobile `api.ts` files

**Out of Scope:**
- New mobile features or screens
- Replacing WatermelonDB / AsyncStorage with a different offline stack
- Barcode scan migration
- Clinical summary / notifications contract work for patient mobile
- A new `mobile.staff.list` transport surface that does not exist today
</domain>

<decisions>
## Implementation Decisions

### D-01: Wire Only Mobile-Backed Shared Domains
**Decision:** Phase 32 wires the shared runtime for the domains the mobile contract surface actually supports: `tenant`, `schedule`, `patients`, `billing.summary`, `compliance.summary`, `tasks`, `wards`, and `alerts`.

**Explicit non-goal:** `DataLayerRuntime.staff.list` remains a stub in mobile because there is no `mobile.staff.list` endpoint in `packages/api-client/src/mobile-contract.ts`.

**Rationale:** The earlier draft overstated the scope by naming `staff` as a contract-matching mobile domain. That transport does not exist.

### D-02: Keep Dual-Layer Offline Architecture
**Decision:** WatermelonDB / AsyncStorage continue to own durable offline writes, optimistic entities, retry, and replay. TanStack Query owns online read caching, deduplication, and refetch.

**Integration point:** successful sync flush or optimistic task mutation completion invalidates the affected query keys.

**Rationale:** The existing sync workers already solve the hard offline-write problem. Replacing them would be unnecessary risk for hospital operations.

### D-03: Add Mobile-First Contracts, Not Generic Placeholders
**Decision:** Add dedicated contracts for `tasks`, `wards`, and `alerts`, and extend the shared patient, billing, and compliance contracts to match the real mobile shapes.

**Examples:**
- Patient detail must cover `blood_group`, `allergies`, `appointments`, `tasks`, and `currentBed`
- Billing needs a summary shape, not only flat `BillingRecord[]`
- Compliance needs a summary shape, not only flat `ComplianceItem[]`
- Alerts use the mobile severity vocabulary (`low | medium | high | urgent`)

**Rationale:** The current web-first contracts are too shallow for the staff chart and patient billing/compliance screens.

### D-04: Migrate Read Paths Domain-by-Domain
**Decision:** Phase 32 migrates read paths to shared hooks domain-by-domain, while keeping specialized write and device-triggered helpers isolated when needed.

**Implication:** task status updates and barcode scan may stay on focused helpers this phase even after read-side `api.ts` sections are removed.

**Rationale:** This keeps the migration aligned with the real codebase without forcing a mutation-system redesign into the same phase.

### D-05: Use Route-Local Loading/Error Wrappers for Suspense Hooks
**Decision:** Mobile screens that adopt suspense-based shared hooks should use route-local loading and error shells instead of introducing a broad mobile testing/rendering abstraction.

**Rationale:** The mobile apps do not currently ship a React Native render-test stack. Small route-local wrappers are the lowest-risk migration path.

### D-06: Close the Recursive Staff Cache Bug by Removing the Legacy Read Path
**Decision:** The `setCachedPatient()` recursion bug in `apps/mobile-staff/src/lib/api.ts` is resolved as part of the patient-detail migration, either by deleting that helper with the migrated read path or by replacing it with a non-recursive implementation if any shared helper remains.

**Rationale:** The bug lives inside the legacy patient read path. The cleanest fix is to stop depending on that path.

### Claude's Discretion
- Exact route-local fallback component shape for suspense-driven mobile screens
- Whether task mutation helpers stay in `api.ts` temporarily or move to a narrower helper module during the staff migration wave
- Exact invalidation granularity (`taskKeys.all` vs list/detail subsets), as long as it stays domain-scoped and reliable
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before implementation.**

### Shared Runtime and Contracts
- `packages/data-layer/src/runtime/create-mobile-runtime.ts`
- `packages/data-layer/src/runtime/types.ts`
- `packages/data-layer/src/contracts/patients.ts`
- `packages/data-layer/src/contracts/billing.ts`
- `packages/data-layer/src/contracts/compliance.ts`
- `packages/data-layer/src/index.ts`

### Mobile Transport Surface
- `packages/api-client/src/mobile-contract.ts`
- `apps/mobile-patient/src/lib/trpc/client.ts`
- `apps/mobile-staff/src/lib/trpc/client.ts`

### Mobile App Surfaces
- `apps/mobile-patient/src/lib/data-layer/runtime.ts`
- `apps/mobile-patient/src/app/billing.tsx`
- `apps/mobile-patient/src/app/compliance.tsx`
- `apps/mobile-patient/src/lib/api.ts`
- `apps/mobile-staff/src/lib/data-layer/runtime.ts`
- `apps/mobile-staff/src/app/(tabs)/index.tsx`
- `apps/mobile-staff/src/app/(tabs)/tasks.tsx`
- `apps/mobile-staff/src/app/(tabs)/alerts.tsx`
- `apps/mobile-staff/src/app/patient/[id].tsx`
- `apps/mobile-staff/src/lib/api.ts`

### Offline / Cache Integration
- `apps/mobile-patient/src/components/providers/QueryProvider.tsx`
- `apps/mobile-staff/src/components/providers/QueryProvider.tsx`
- `apps/mobile-staff/src/lib/sync/worker.ts`
- `apps/mobile-staff/src/db/repositories/tasksRepository.ts`
- `apps/mobile-staff/src/db/repositories/alertsRepository.ts`
</canonical_refs>

<code_context>
## Existing Code Insights

### Confirmed Current State
- `createMobileRuntime()` currently wires only `tenant` and `schedule`; all other namespaces are stubs.
- `packages/api-client/src/mobile-contract.ts` exposes `mobile.tasks`, `mobile.patients`, `mobile.wards`, `mobile.alerts`, `mobile.compliance.summary`, and `mobile.patients.billingSummary`.
- There is **no** `mobile.staff` router namespace.
- Both mobile apps already use `createDataLayerQueryClient()` through a local `QueryProvider`, but the client instance is hidden inside component state and cannot currently be reused by sync workers.
- Both mobile apps use `vitest`; neither app currently includes a native render-test library.

### Contract Gaps
- `PatientDetailSchema` in `packages/data-layer` does not cover the richer staff chart shape.
- Billing and compliance contracts are web-list oriented and do not match the patient-mobile summary responses.
- Tasks, wards, and alerts do not yet exist as first-class shared domains.

### Migration Targets
- Patient mobile: billing and compliance screens are still `useEffect` + service-wrapper driven.
- Staff mobile: rounds, tasks, alerts, and patient chart still depend on the broad `src/lib/api.ts` read surface.
- Staff schedule already proves that a shared runtime + shared hook path works on mobile.
</code_context>

<specifics>
## Specific Ideas

- Treat Phase 32 as a five-plan phase:
  1. contract and hook foundation
  2. mobile runtime wiring + query-client foundation
  3. patient app migration
  4. staff app migration + sync invalidation
  5. verification and closeout
- Keep the migration honest about unsupported namespaces instead of pretending the mobile layer has parity with web.
- Prefer deleting migrated read helpers over keeping parallel codepaths alive.
</specifics>

<deferred>
## Deferred Ideas

- Patient clinical summary as a shared data-layer domain
- Notification-message contracts
- Barcode scan migration into the shared runtime
- Shared mutation hooks for mobile task updates
</deferred>

---

*Phase: 32-mobile-data-alignment*
*Context gathered: 2026-03-28*
*Based on: the live mobile contract router, current Expo app read paths, and the existing `@khanect/data-layer` runtime surface*
