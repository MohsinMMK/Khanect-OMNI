---
phase: 06-mobile-clinical-workspace
plan: 02
subsystem: api
tags: [watermelondb, trpc, zod, vitest, offline-first, sync-worker, react-native]

requires:
  - phase: 06-mobile-clinical-workspace
    provides: Mobile clinical workspace UI design contract and patterns

provides:
  - WatermelonDB repositories for vitals, notes, diagnoses, and medications
  - Extended tRPC mobile contracts with Zod schemas for clinical workflows
  - Wired mobile runtime with recordVital, addClinicalNote, updateClinicalNote, listDiagnoses, listMedications
  - Offline-safe optimistic mutation wrappers in api.ts
  - Sync worker payload parsers and reconcilers for vital:create, note:create, note:update, medication:administer
  - Clinical normalizers mapping tRPC responses to data-layer contracts
  - Passing unit tests for data-layer runtime and mobile-staff sync worker

affects:
  - mobile-staff clinical workspace screens
  - sync worker offline replay pipeline
  - data-layer runtime consumers

tech-stack:
  added: []
  patterns:
    - "Optimistic write + sync queue fallback for offline mutations"
    - "tRPC contract extension with createTypeOnlyResolver"
    - "WatermelonDB repository pattern with parse*/write*Raw, Map cache, hydrateCache"
    - "Sync worker reconciliation with TanStack Query invalidation"

key-files:
  created:
    - apps/mobile-staff/src/db/repositories/vitalsRepository.ts
    - apps/mobile-staff/src/db/repositories/notesRepository.ts
    - apps/mobile-staff/src/db/repositories/diagnosesRepository.ts
    - apps/mobile-staff/src/db/repositories/medicationsRepository.ts
    - apps/mobile-staff/src/lib/trpc/clinical-normalizer.ts
  modified:
    - apps/mobile-staff/src/db/repositories/index.ts
    - packages/api-client/src/schemas.ts
    - packages/api-client/src/mobile-contract.ts
    - packages/data-layer/src/runtime/create-mobile-runtime.ts
    - apps/mobile-staff/src/lib/data-layer/runtime.ts
    - packages/data-layer/src/__tests__/create-mobile-runtime.test.ts
    - apps/mobile-staff/src/lib/api.ts
    - apps/mobile-staff/src/lib/sync/worker.ts
    - apps/mobile-staff/src/lib/sync/__tests__/worker.test.ts

key-decisions:
  - "Kept clinical normalizers in mobile-staff (not data-layer) to avoid coupling data-layer to tRPC response shapes"
  - "Used simple replay reconciliation for clinical entities (no conflict resolution) because backend is authoritative for vitals, notes, and medications"
  - "Injected invalidatePatientRecordQueries into sync worker so shared read screens refresh immediately after successful sync"

patterns-established:
  - "Offline mutation wrapper: optimistic local write -> tRPC mutate -> normalize -> upsert -> enqueue on failure"
  - "Sync worker reconciler: parse payload -> tRPC replay -> normalize -> upsert -> invalidate queries -> telemetry"

requirements-completed: [MOB-01, MOB-02, MOB-03]

duration: 20min
completed: 2026-04-15
---

# Phase 06: Plan 02 — Mobile Clinical Workspace Data Layer Summary

**WatermelonDB repositories, extended tRPC contracts, wired mobile runtime, offline mutation wrappers, and sync worker reconciliation for vitals, notes, diagnoses, and medications**

## Performance

- **Duration:** 20 min
- **Started:** 2026-04-15T03:19:41+05:30
- **Completed:** 2026-04-15T03:39:46+05:30
- **Tasks:** 3
- **Files modified:** 11

## Accomplishments
- Created four WatermelonDB repositories (vitals, notes, diagnoses, medications) with CRUD, cache hydration, and optimistic updates
- Extended `packages/api-client` with Zod schemas and tRPC procedures for six clinical mobile endpoints
- Wired `createMobileRuntime` and `createMobileStaffRuntime` with optional clinical dependencies
- Implemented offline-safe API wrappers in `apps/mobile-staff/src/lib/api.ts` with optimistic writes and sync queue fallback
- Extended sync worker to parse and reconcile `vital:create`, `note:create`, `note:update`, and `medication:administer` queue items
- Added patient record query invalidation to sync worker so read screens refresh after successful sync
- All data-layer runtime tests (28 tests) and mobile-staff sync worker tests (7 tests) pass

## Task Commits

Each task was committed atomically:

1. **Task 1: Create WatermelonDB repositories for clinical entities** - `41bd73e26` (feat)
2. **Task 2: Extend tRPC contracts and mobile runtime for clinical workflows** - `c4a46fdb8` (feat)
3. **Task 3: Add API wrappers, normalizers, and sync worker support for clinical entities** - `3b7d94933` (feat)

## Files Created/Modified
- `apps/mobile-staff/src/db/repositories/vitalsRepository.ts` - WatermelonDB CRUD + optimistic insert for vitals
- `apps/mobile-staff/src/db/repositories/notesRepository.ts` - WatermelonDB CRUD + optimistic insert/update for clinical notes
- `apps/mobile-staff/src/db/repositories/diagnosesRepository.ts` - WatermelonDB read cache for diagnoses
- `apps/mobile-staff/src/db/repositories/medicationsRepository.ts` - WatermelonDB read cache + optimistic administer toggle
- `apps/mobile-staff/src/db/repositories/index.ts` - Exports all new repository functions
- `packages/api-client/src/schemas.ts` - Added clinical workspace Zod schemas
- `packages/api-client/src/mobile-contract.ts` - Added clinical procedures under `mobile.patients`
- `packages/data-layer/src/runtime/create-mobile-runtime.ts` - Extended runtime with clinical methods
- `apps/mobile-staff/src/lib/data-layer/runtime.ts` - Injected clinical tRPC methods
- `packages/data-layer/src/__tests__/create-mobile-runtime.test.ts` - Added tests for clinical methods
- `apps/mobile-staff/src/lib/trpc/clinical-normalizer.ts` - Normalizers for vital, note, diagnosis, medication responses
- `apps/mobile-staff/src/lib/api.ts` - Offline-safe wrappers for clinical mutations
- `apps/mobile-staff/src/lib/sync/worker.ts` - Extended sync worker with clinical payload parsers and reconcilers
- `apps/mobile-staff/src/lib/sync/__tests__/worker.test.ts` - Added test for `vital:create` queue item processing

## Decisions Made
- Kept clinical normalizers in `mobile-staff` rather than `data-layer` to preserve package boundaries (data-layer should not depend on tRPC response shapes)
- Used simple replay reconciliation for clinical sync items because the backend is authoritative; no client-side conflict resolution needed
- Wired `invalidatePatientRecordQueries` into the sync worker so shared TanStack Query keys are invalidated after successful reconciliation

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed sync worker test mock resolution for async mocks**
- **Found during:** Task 3 (sync worker test for vital:create)
- **Issue:** The `vital:create` sync worker test failed because `markSyncItemCompleted` was never reached. Root cause: plain `vi.fn()` mocks for `markSyncItemProcessing`, `markSyncItemCompleted`, and `markSyncItemFailed` interacted poorly with vitest's async mock tracking in this specific test file, causing the promise chain to behave unexpectedly.
- **Fix:** Changed all sync state mocks in the test to use `vi.fn().mockResolvedValue(undefined)` so they explicitly return resolved promises.
- **Files modified:** `apps/mobile-staff/src/lib/sync/__tests__/worker.test.ts`
- **Verification:** Mobile-staff sync worker tests pass (7/7)
- **Committed in:** `3b7d94933` (Task 3 commit)

---

**Total deviations:** 1 auto-fixed (1 bug)
**Impact on plan:** Minor test-only fix. No scope creep or behavior change.

## Issues Encountered
- Sync worker `vital:create` test initially failed with `markSyncItemCompleted` receiving 0 calls despite all intermediate assertions passing. After isolating the test and comparing with the existing `worker.invalidation.test.ts` (which uses `mockResolvedValue`), the fix was identified as ensuring all async mocks return explicit resolved promises.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Mobile clinical workspace data layer is complete and tested
- Ready for UI screen implementation that consumes the new repositories and API wrappers
- Sync worker can replay offline clinical mutations once backend mobile service endpoints are live

## Self-Check: PASSED
- Created files exist: `apps/mobile-staff/src/lib/trpc/clinical-normalizer.ts`
- Commits exist: `41bd73e26`, `c4a46fdb8`, `3b7d94933`
- All verification commands passed

---
*Phase: 06-mobile-clinical-workspace*
*Completed: 2026-04-15*
