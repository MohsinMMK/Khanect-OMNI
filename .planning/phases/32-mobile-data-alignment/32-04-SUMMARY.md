---
phase: 32-mobile-data-alignment
plan: "04"
subsystem: mobile-staff
tags:
  - mobile
  - data-layer
  - tanstack-query
  - watermelondb
  - offline-sync
dependency_graph:
  requires:
    - 32-01  # shared contracts, hooks, keys
    - 32-02  # createMobileRuntime wiring, queryClient singleton
  provides:
    - staff-screens-on-shared-hooks
    - sync-query-invalidation
  affects:
    - apps/mobile-staff
tech_stack:
  patterns:
    - useSuspenseQuery via shared hooks (Suspense boundary per screen)
    - queryClient.invalidateQueries after WatermelonDB sync worker success
    - Re-export shared Task type from api.ts for migration transition
key_files:
  modified:
    - apps/mobile-staff/src/app/(tabs)/index.tsx
    - apps/mobile-staff/src/app/(tabs)/tasks.tsx
    - apps/mobile-staff/src/app/(tabs)/alerts.tsx
    - apps/mobile-staff/src/app/patient/[id].tsx
    - apps/mobile-staff/src/lib/api.ts
    - apps/mobile-staff/src/db/repositories/tasksRepository.ts
    - apps/mobile-staff/src/db/repositories/alertsRepository.ts
    - apps/mobile-staff/src/lib/sync/worker.ts
    - apps/mobile-staff/src/lib/sync/conflictPolicy.ts
    - apps/mobile-staff/src/lib/trpc/task-normalizer.ts
  created:
    - apps/mobile-staff/src/lib/sync/__tests__/worker.invalidation.test.ts
decisions:
  - Suspense boundary per screen — outer screen component is a loading shell, inner content component owns the hook call
  - updateTaskStatus kept in api.ts as the offline mutation path; screen calls it then refetches
  - Task type re-exported from api.ts pointing to @khanect/data-layer to avoid bulk import rewrites in sync/conflict machinery during migration
  - invalidateTaskQueries added as optional dep to StaffSyncWorkerDeps so it can be omitted in existing tests without breaking them
  - alertsRepository normalizes severity to MobileAlert.severity enum ('low'|'medium'|'high'|'urgent') when reading from WatermelonDB
metrics:
  duration: 45min
  completed: "2026-03-28"
  tasks: 2
  files: 11
---

# Phase 32 Plan 04: Staff Mobile Alignment and Sync Bridge Summary

**One-liner:** Staff rounds, tasks, alerts, and patient chart migrated to shared `@khanect/data-layer` hooks with WatermelonDB sync worker wired to query key invalidation.

## What Was Built

### Task 1: Migrate staff read screens to the shared data layer

All four staff read screens now consume the shared runtime through hooks from `@khanect/data-layer`. Each screen uses a `Suspense` boundary with a loading fallback shell so the hook's suspend behavior is handled correctly in Expo.

**Rounds screen (`index.tsx`):** `useWardsListQuery(runtime)` replaces `fetchWards` + manual `useState`. Ward stats (`totalBeds`, `occupiedBeds`, `availableBeds`) come directly from `WardsListResponse.data` and aggregate fields.

**Tasks screen (`tasks.tsx`):** `useTasksListQuery(runtime, input)` replaces `fetchTasks`. The `filter` state is lifted to the outer screen component and passed as `TaskListInput` to the inner `TasksContent` component which owns the hook call. The `updateTaskStatus` mutation helper in `api.ts` is preserved for the inline status update action.

**Alerts screen (`alerts.tsx`):** `useAlertsListQuery(runtime)` replaces `fetchAlerts` + `useState`. The type used in the render is now `MobileAlert` from `@khanect/data-layer`.

**Patient chart (`patient/[id].tsx`):** `usePatientDetailQuery(runtime, patientId)` replaces `fetchPatient` + `patientDetailCache`. The tab bar (overview / appointments / tasks) is lifted to the outer screen component so tab switching doesn't trigger a Suspense re-mount. The shared `PatientDetail` type has `appointments` and `tasks` as optional arrays, so the render guards against `undefined` with `?? []`.

**api.ts shrink:** Removed `fetchTasks`, `fetchWards`, `fetchPatients`, `fetchPatient`, `fetchAlerts`, the `patientDetailCache` / `wardsCache` / `wardStatsCache` module-level caches, the recursive `setCachedPatient` bug (the function called itself unconditionally — now gone), and the stale `Patient`, `PatientDetail`, `PatientSummary`, `WardSummary`, `ScannedPatient` type definitions that are now covered by shared contracts. Kept: `updateTaskStatus`, `updateTaskPriority`, `scanBarcode`, `fetchScheduleEvents`, `Alert`, `ScheduleEvent`, `ScanResult`, and `isAuthError`.

### Task 2: Update repository type imports and invalidate shared queries after sync

**tasksRepository.ts:** Imports `Task` from `@khanect/data-layer` instead of `../../lib/api`. The `description`, `due_at`, and `completed_at` fields now properly use `string | null` (matching the shared schema) instead of `string | undefined`.

**alertsRepository.ts:** Imports `MobileAlert as Alert` from `@khanect/data-layer`. Added severity normalization: when hydrating from WatermelonDB rows, unknown severity values fall back to `'low'` to satisfy the shared contract enum.

**conflictPolicy.ts:** Imports `Task` from `@khanect/data-layer`.

**task-normalizer.ts:** Imports `Task` from `@khanect/data-layer`; returns `null` for optional nullable fields instead of `undefined` to match the shared schema shape.

**api.ts (Task type):** Re-exports `Task` from `@khanect/data-layer` so consumers that still import `Task` from `'../api'` (the sync worker, conflict policy) continue to compile without churn during the migration transition.

**worker.ts — query invalidation:** Added `invalidateTaskQueries?: () => Promise<void>` to `StaffSyncWorkerDeps`. The default deps factory (used at runtime) injects an implementation that calls `queryClient.invalidateQueries({ queryKey: tasksKeys.all })`. Both `reconcileTaskStatus` and `reconcileTaskPriority` call `deps.invalidateTaskQueries?.()` after successfully completing so shared-hook screens immediately reflect the resolved task state.

**Tests:** `worker.invalidation.test.ts` — 4 focused tests that verify:
1. `invalidateTaskQueries` is called after successful status reconciliation
2. `invalidateTaskQueries` is called after successful priority reconciliation
3. `invalidateTaskQueries` is NOT called when the remote call fails
4. The worker does not crash when `invalidateTaskQueries` is absent (optional dep)

## Verification Results

```
pnpm --filter @khanect/mobile-staff run typecheck   → PASS (0 errors)
pnpm --filter @khanect/mobile-staff run test:run    → PASS (49 tests across 9 files)
```

Test count: 35 pre-existing + 4 new invalidation tests = 49 total.

## Deviations from Plan

**[Rule 1 - Bug] Fixed recursive `setCachedPatient` bug**
- **Found during:** Task 1 (reading `api.ts`)
- **Issue:** `setCachedPatient(id, detail)` called itself unconditionally before returning, causing infinite recursion on any patient fetch
- **Fix:** Removed the function entirely by migrating `fetchPatient` to use `usePatientDetailQuery`; the TanStack Query cache replaces the hand-rolled LRU
- **Files modified:** `apps/mobile-staff/src/lib/api.ts`

**[Rule 2 - Missing functionality] Added `Task` re-export to api.ts**
- **Found during:** Task 2 (updating type imports)
- **Issue:** `conflictPolicy.ts`, `worker.ts` import `Task` from `'../api'`; changing those to data-layer directly would require touching the sync machinery that already has its own test suite
- **Fix:** `api.ts` re-exports `Task` from `@khanect/data-layer` so the import path works unchanged while the type is now the shared contract

**[Scope deviation] conflictPolicy.ts and task-normalizer.ts type source changed**
- These are not listed in plan `<files>` but their `Task` import was `from '../api'` pointing to the local type. Updating them was necessary to satisfy the typecheck after tasksRepository.ts switched to the shared type, which changed what `upsertTask` accepts.

## Commits

| Hash | Description |
|------|-------------|
| `8ef347eb2` | feat(32-04): migrate staff read screens to shared data-layer hooks |
| `d31b201e7` | feat(32-04): update repository imports and add sync-to-query invalidation |

## Self-Check: PASSED

All key files found on disk. Both commits verified in git log.

| Check | Result |
|-------|--------|
| `apps/mobile-staff/src/app/(tabs)/index.tsx` | FOUND |
| `apps/mobile-staff/src/app/(tabs)/tasks.tsx` | FOUND |
| `apps/mobile-staff/src/app/(tabs)/alerts.tsx` | FOUND |
| `apps/mobile-staff/src/app/patient/[id].tsx` | FOUND |
| `apps/mobile-staff/src/lib/api.ts` | FOUND |
| `apps/mobile-staff/src/db/repositories/tasksRepository.ts` | FOUND |
| `apps/mobile-staff/src/db/repositories/alertsRepository.ts` | FOUND |
| `apps/mobile-staff/src/lib/sync/worker.ts` | FOUND |
| `apps/mobile-staff/src/lib/sync/__tests__/worker.invalidation.test.ts` | FOUND |
| Commit `8ef347eb2` | FOUND |
| Commit `d31b201e7` | FOUND |
