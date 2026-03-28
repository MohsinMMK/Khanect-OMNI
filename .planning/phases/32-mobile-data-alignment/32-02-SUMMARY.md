---
phase: 32-mobile-data-alignment
plan: 02
subsystem: mobile
tags: [react-native, expo, trpc, tanstack-query, data-layer, runtime, mobile-patient, mobile-staff]

requires:
  - phase: 32-01
    provides: "MobileRuntimeDeps interface, createMobileRuntime factory, tasks/wards/alerts stubs, billing.summary/compliance.summary stubs"
  - phase: 25
    provides: "DataLayerRuntime interface, createDataLayerQueryClient factory"

provides:
  - "createMobileRuntime factory accepts optional transport deps for patients, billing, compliance, tasks, wards, alerts"
  - "mobile-patient runtime injects listPatients, getBillingSummary, getComplianceSummary via tRPC"
  - "mobile-staff runtime injects listPatients, getPatientById, listTasks, listWards, listAlerts via tRPC"
  - "Both apps export queryClient singleton from lib/query-client.ts for sync worker invalidation"
  - "Both QueryProviders consume singleton instead of owning internal useState instance"
  - "create-mobile-runtime.test.ts: 21 tests covering wired paths, stub fallbacks, unsupported namespaces"
  - "Both mobile tsconfigs include @khanect/data-layer path mapping to source for typecheck"

affects: [32-03, 32-04, 32-05, mobile-patient, mobile-staff, data-layer]

tech-stack:
  added: []
  patterns:
    - "Optional deps pattern: factory accepts deps as optional fields; when absent returns honest stubs"
    - "Singleton queryClient: module-level creation in lib/query-client.ts imported by QueryProvider and future sync workers"
    - "Status cast pattern: tRPC expects narrow enum types; adapter casts string status at call site"
    - "Wards list uses empty {} input (tRPC mobileWardsListInputSchema has no params)"
    - "Alerts list omits unsupported severity filter (tRPC mobileAlertsListInputSchema only has limit)"

key-files:
  created:
    - packages/data-layer/src/__tests__/create-mobile-runtime.test.ts
    - apps/mobile-patient/src/lib/query-client.ts
    - apps/mobile-staff/src/lib/query-client.ts
  modified:
    - packages/data-layer/src/runtime/create-mobile-runtime.ts
    - packages/data-layer/src/runtime/create-mobile-runtime.js
    - apps/mobile-patient/src/lib/data-layer/runtime.ts
    - apps/mobile-staff/src/lib/data-layer/runtime.ts
    - apps/mobile-patient/src/components/providers/QueryProvider.tsx
    - apps/mobile-staff/src/components/providers/QueryProvider.tsx
    - apps/mobile-patient/tsconfig.json
    - apps/mobile-staff/tsconfig.json

key-decisions:
  - "getBillingSummary dep uses { id } (matching mobilePatientBillingSummaryInputSchema), not { patient_id }"
  - "staff.list remains explicit stub — no mobile.staff backend endpoint exists"
  - "listTasks wraps string status/priority into single-element arrays to match tRPC array types"
  - "listWards passes {} to tRPC (schema has no params); severity filter dropped from listAlerts"
  - "AlertsListResponse cast at call site: tRPC infers severity as string, server returns enum values at runtime"
  - "Both QueryProviders now consume exported singleton (removes per-render instantiation risk)"
  - "tsconfig path mapping added for @khanect/data-layer pointing to src/index.ts (same pattern as api-client)"

patterns-established:
  - "Optional dep pattern: MobileRuntimeDeps fields optional; factory returns honest stub when absent"
  - "queryClient singleton: lib/query-client.ts exports singleton, QueryProvider imports it"

requirements-completed:
  - ALIGN-01

duration: 45min
completed: 2026-03-28
---

# Phase 32 Plan 02: Runtime Wiring and Mobile Query Client Foundation Summary

**Real tRPC transport wired into createMobileRuntime for 6 domains (patients, billing, compliance, tasks, wards, alerts); both Expo apps expose a module-level queryClient singleton enabling future sync-worker cache invalidation**

## Performance

- **Duration:** ~45 min
- **Started:** 2026-03-28T18:40:00Z
- **Completed:** 2026-03-28T19:25:00Z
- **Tasks:** 2
- **Files modified:** 10

## Accomplishments

- Extended `MobileRuntimeDeps` with 7 optional transport deps (listPatients, getPatientById, getBillingSummary, getComplianceSummary, listTasks, listWards, listAlerts) — all optional so apps inject only what they use
- Wired mobile-patient runtime with patient list, billing summary, and compliance summary tRPC endpoints
- Wired mobile-staff runtime with patient list/detail, tasks, wards, and alerts tRPC endpoints
- Created `lib/query-client.ts` singletons in both apps; updated QueryProviders to consume them
- Added `create-mobile-runtime.test.ts` with 21 focused tests covering wired data mapping, stub fallback, and unsupported namespaces
- Fixed `@khanect/data-layer` path mapping in both mobile app tsconfigs (was missing, preventing typecheck)

## Task Commits

1. **Task 1: Wire createMobileRuntime to the real mobile transport surface** - `106d0930` (feat)
2. **Task 2: Wire both Expo runtimes and expose reusable query clients** - `9eb187e1` (feat)

## Files Created/Modified

- `packages/data-layer/src/runtime/create-mobile-runtime.ts` - Extended MobileRuntimeDeps + wired implementations with stub fallbacks
- `packages/data-layer/src/runtime/create-mobile-runtime.js` - Compiled JS kept in sync with TS source
- `packages/data-layer/src/__tests__/create-mobile-runtime.test.ts` - 21 tests for wired and stub behavior
- `apps/mobile-patient/src/lib/query-client.ts` - Module-level queryClient singleton (new)
- `apps/mobile-staff/src/lib/query-client.ts` - Module-level queryClient singleton (new)
- `apps/mobile-patient/src/components/providers/QueryProvider.tsx` - Imports singleton instead of owning it
- `apps/mobile-staff/src/components/providers/QueryProvider.tsx` - Imports singleton instead of owning it
- `apps/mobile-patient/src/lib/data-layer/runtime.ts` - Injects listPatients, getBillingSummary, getComplianceSummary
- `apps/mobile-staff/src/lib/data-layer/runtime.ts` - Injects listPatients, getPatientById, listTasks, listWards, listAlerts
- `apps/mobile-patient/tsconfig.json` - Added @khanect/data-layer path mapping
- `apps/mobile-staff/tsconfig.json` - Added @khanect/data-layer path mapping

## Decisions Made

- `getBillingSummary` dep uses `{ id }` param (matching `mobilePatientBillingSummaryInputSchema`), not `{ patient_id }` — the tRPC schema uses `id` as the key
- `staff.list` stays as explicit stub: there is no `mobile.staff.list` tRPC endpoint; staff app uses WatermelonDB for staff data
- `listTasks` wraps single status/priority strings into arrays: tRPC schema uses `z.array(taskStatusSchema)` not single strings
- `listWards` passes empty `{}` input: `mobileWardsListInputSchema = z.object({})` has no params
- `listAlerts` drops the `severity` filter: `mobileAlertsListInputSchema` only has `limit`; cast return to `AlertsListResponse` to bridge tRPC's `string` severity vs contract's enum type
- Both QueryProviders now import the singleton (removes the per-render `useState(() => ...)` instantiation pattern)
- Added `@khanect/data-layer` to both mobile tsconfig `paths` (pointing to `src/index.ts`), matching the pattern already used for `@khanect/api-client`

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed getBillingSummary param name mismatch**
- **Found during:** Task 2 (Wire Expo runtimes)
- **Issue:** MobileRuntimeDeps.getBillingSummary defined with `{ patient_id: string }` but tRPC `mobilePatientBillingSummaryInputSchema` uses `{ id: string }`
- **Fix:** Changed dep interface to `{ id: string }` and updated call site to `{ id: patientId }`
- **Files modified:** packages/data-layer/src/runtime/create-mobile-runtime.ts, create-mobile-runtime.js
- **Committed in:** 9eb187e1 (Task 2 commit)

**2. [Rule 1 - Bug] Fixed tRPC schema shape mismatches for tasks/wards/alerts**
- **Found during:** Task 2 (mobile-staff runtime typecheck)
- **Issue:** MobileRuntimeDeps used `string` types for status/priority while tRPC expects `enum[]`; wards had `{ limit, offset }` but tRPC uses `{}`; alerts severity not in tRPC schema
- **Fix:** Cast status/priority to enum arrays in listTasks; pass `{}` to listWards; omit severity in listAlerts; cast alerts return type at call site
- **Files modified:** apps/mobile-staff/src/lib/data-layer/runtime.ts
- **Committed in:** 9eb187e1 (Task 2 commit)

**3. [Rule 3 - Blocking] Added @khanect/data-layer to mobile tsconfig paths**
- **Found during:** Task 2 (mobile-patient typecheck)
- **Issue:** Both mobile app tsconfigs lacked `@khanect/data-layer` path mapping; TypeScript couldn't resolve the module
- **Fix:** Added path entries pointing to `../../packages/data-layer/src/index.ts` (same pattern as api-client)
- **Files modified:** apps/mobile-patient/tsconfig.json, apps/mobile-staff/tsconfig.json
- **Committed in:** 9eb187e1 (Task 2 commit)

**4. [Rule 3 - Blocking] Built @khanect/shared to fix pre-existing typecheck blocker**
- **Found during:** Task 2 (mobile-patient typecheck)
- **Issue:** `@khanect/shared` dist/ didn't exist; supabase.ts imports `Database` type from it
- **Fix:** Ran `pnpm --filter @khanect/shared run build`
- **Files modified:** packages/shared/dist/ (generated, gitignored)
- **Committed in:** not committed (dist/ is gitignored)

---

**Total deviations:** 4 auto-fixed (1 param name bug, 1 schema shape bug, 2 blocking issues)
**Impact on plan:** All auto-fixes necessary for typecheck correctness. No scope creep.

## Issues Encountered

- The Plan 01 commits were on `master` but this worktree was behind master. Fixed by running `git merge master` before starting execution.
- The Plan 01 commits updated `create-mobile-runtime.ts` with stubs but did NOT update the corresponding `create-mobile-runtime.js` compiled file. This caused test failures (vitest imported the stale JS). Fixed by writing the new JS file as part of Task 1.

## Next Phase Readiness

- Plan 32-03 (patient app screen migration) can now use `useBillingSummaryQuery` and `useComplianceSummaryQuery` hooks — runtime is wired
- Plan 32-04 (staff app screen migration) can now use `useTasksListQuery`, `useWardsListQuery`, `useAlertsListQuery` hooks — runtime is wired
- Sync workers in both apps can import `queryClient` from `lib/query-client.ts` for invalidation after WatermelonDB/AsyncStorage sync flush
- The singleton pattern is ready — Plans 32-03 and 32-04 should wire `queryClient.invalidateQueries(domainKeys.all)` after sync flushes

---
*Phase: 32-mobile-data-alignment*
*Completed: 2026-03-28*

## Self-Check: PASSED

- FOUND: packages/data-layer/src/__tests__/create-mobile-runtime.test.ts
- FOUND: apps/mobile-patient/src/lib/query-client.ts
- FOUND: apps/mobile-staff/src/lib/query-client.ts
- FOUND: .planning/phases/32-mobile-data-alignment/32-02-SUMMARY.md
- FOUND commit 106d09304 (feat(32-02): wire createMobileRuntime with optional Phase 32 transport deps)
- FOUND commit 9eb187e14 (feat(32-02): wire Expo runtimes with real tRPC deps and expose queryClient singletons)
- FOUND commit 3e5250573 (docs(32-02): complete runtime wiring and query client foundation plan summary)
- All 91 data-layer tests pass
- mobile-patient typecheck: PASS
- mobile-staff typecheck: PASS
