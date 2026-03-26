---
phase: 25-multi-tenant-data-layer
plan: 03
subsystem: ui
tags: [tanstack-query, data-layer, runtime-adapter, valibot, react-query, web-vite, mobile-patient, mobile-staff]

# Dependency graph
requires:
  - phase: 25-multi-tenant-data-layer
    plan: 01
    provides: "@khanect/data-layer package with Valibot contracts, query keys, runtime types, DataLayerRuntime interface"
  - phase: 25-multi-tenant-data-layer
    plan: 02
    provides: "TanStack Start server functions (getTenantSessionServerFn, listScheduleWindowServerFn, etc.) and tenant/audit middleware"
provides:
  - "Shared TanStack Query option builders: tenantSessionQueryOptions, scheduleWindowQueryOptions, scheduleFormOptionsQueryOptions, setScheduleEventStatusMutationOptions"
  - "Shared hooks: useTenantSessionQuery, useScheduleWindowQuery, useScheduleFormOptionsQuery, useSetScheduleEventStatusMutation"
  - "Web runtime adapter (createWebRuntime) bridging shared hooks to Start server functions"
  - "Mobile-patient runtime adapter (createMobilePatientRuntime) bridging to tRPC proxy client"
  - "Mobile-staff runtime adapter (createMobileStaffRuntime) bridging to tRPC proxy client"
  - "QueryClientProvider wired into web-vite root via createDataLayerQueryClient()"
  - "QueryProvider added to mobile-staff RootLayout"
  - "Dashboard, appointments, and schedule screens migrated to @khanect/data-layer"
affects: [25-file-based-routing, 26-openFGA-integration, 32-mobile-data-alignment]

# Tech tracking
tech-stack:
  added:
    - "@tanstack/react-query queryOptions() helper (TanStack Query v5 compatible option builders)"
    - "@khanect/data-layer added to mobile-patient and mobile-staff package.json"
    - "@tanstack/react-query added to mobile-staff package.json"
  patterns:
    - "Runtime adapter pattern: DataLayerRuntime interface separates transport from query logic"
    - "Singleton runtime per module: `const runtime = createWebRuntime()` at module scope"
    - "UndefinedInitialDataOptions cast: required for TanStack Query v5 typed hook return values"
    - "queryOptions() helper: required for staleTime in TanStack Query v5 (not on QueryOptions type)"
    - "QueryClientProvider in root: createDataLayerQueryClient() factory used across all surfaces"

key-files:
  created:
    - "packages/data-layer/src/tenant/query-options.ts - tenantSessionQueryOptions builder"
    - "packages/data-layer/src/tenant/hooks.ts - useTenantSessionQuery hook"
    - "packages/data-layer/src/schedule/query-options.ts - schedule query option builders"
    - "packages/data-layer/src/schedule/hooks.ts - schedule hooks including useMutation"
    - "packages/data-layer/src/__tests__/hooks.test.ts - 7 tests for query option builders"
    - "apps/web-vite/app/lib/data-layer/runtime.ts - Web runtime adapter"
    - "apps/mobile-patient/src/lib/data-layer/runtime.ts - Mobile patient runtime adapter"
    - "apps/mobile-staff/src/lib/data-layer/runtime.ts - Mobile staff runtime adapter"
    - "apps/mobile-staff/src/components/providers/QueryProvider.tsx - React Query provider"
    - "apps/web-vite/app/routes/_authenticated.dashboard.test.tsx - Dashboard import contract tests"
  modified:
    - "packages/data-layer/src/index.ts - Added exports for hooks and query-options"
    - "apps/web-vite/app/routes/__root.tsx - Added QueryClientProvider"
    - "apps/mobile-patient/src/components/providers/QueryProvider.tsx - Uses createDataLayerQueryClient()"
    - "apps/mobile-patient/package.json - Added @khanect/data-layer dep"
    - "apps/mobile-staff/package.json - Added @khanect/data-layer + @tanstack/react-query deps"
    - "apps/mobile-staff/src/app/_layout.tsx - Wrapped Slot with QueryProvider"
    - "apps/web-vite/app/routes/_authenticated.dashboard.tsx - Uses useTenantSessionQuery + useScheduleWindowQuery"
    - "apps/mobile-patient/src/app/(tabs)/appointments.tsx - Uses useScheduleWindowQuery + useSetScheduleEventStatusMutation"
    - "apps/mobile-staff/src/app/(tabs)/schedule.tsx - Uses useScheduleWindowQuery"

key-decisions:
  - "Use queryOptions() helper from TanStack Query v5 for option builders (not bare QueryOptions type, which doesn't accept staleTime)"
  - "Cast to UndefinedInitialDataOptions in hooks to satisfy TypeScript without losing return type inference"
  - "createWebRuntime() imported from surface-local lib, not from @khanect/data-layer - keeps the package surface-agnostic"
  - "Singleton runtime per module (not per component) - avoids QueryClient invalidation issues from identity churn"
  - "Mobile runtimes return empty arrays for listFormOptions() in initial slice - form options not needed for basic schedule display"

patterns-established:
  - "Runtime adapter pattern: each surface has its own runtime.ts that bridges DataLayerRuntime to local transport"
  - "Hook consumers import hooks from @khanect/data-layer and runtime from surface-local lib"
  - "QueryClientProvider at app root level using shared createDataLayerQueryClient() factory"

requirements-completed: [DATA-02, DATA-03]

# Metrics
duration: 15min
completed: 2026-03-26
---

# Phase 25 Plan 03: Runtime Adapters and Shared Query Hooks Summary

**Shared TanStack Query hooks operational in web and mobile via surface-local DataLayerRuntime adapters bridging Start server functions and tRPC clients**

## Performance

- **Duration:** 15 min
- **Started:** 2026-03-26T08:36:13Z
- **Completed:** 2026-03-26T08:51:31Z
- **Tasks:** 3
- **Files modified:** 14 created/modified

## Accomplishments
- Created shared TanStack Query option builders and hooks in `@khanect/data-layer` (tenant session + schedule window/form/mutation)
- Implemented runtime adapters for all 3 surfaces: web-vite (Start server functions), mobile-patient (tRPC), mobile-staff (tRPC)
- Wired QueryClientProvider into web-vite root and mobile-staff root layout
- Migrated 3 screens to consume `@khanect/data-layer`: dashboard, patient appointments, staff schedule
- All 27 tests passing (12 data-layer + 15 web-vite); pre-existing mobile-patient test failures confirmed unrelated to this plan

## Task Commits

Each task was committed atomically:

1. **Task 1: Create shared query-option builders and hooks in @khanect/data-layer** - `51658ba8c` (feat)
2. **Task 2: Add runtime adapters and React Query providers for each surface** - `a052161f6` (feat)
3. **Task 3: Consume the shared hooks in one route/screen per surface** - `7ce214502` (feat)

## Files Created/Modified
- `packages/data-layer/src/tenant/query-options.ts` - tenantSessionQueryOptions() using queryOptions() helper
- `packages/data-layer/src/tenant/hooks.ts` - useTenantSessionQuery() with UndefinedInitialDataOptions cast
- `packages/data-layer/src/schedule/query-options.ts` - scheduleWindowQueryOptions(), scheduleFormOptionsQueryOptions(), setScheduleEventStatusMutationOptions()
- `packages/data-layer/src/schedule/hooks.ts` - useScheduleWindowQuery(), useScheduleFormOptionsQuery(), useSetScheduleEventStatusMutation()
- `packages/data-layer/src/__tests__/hooks.test.ts` - 7 unit tests for query option builders
- `packages/data-layer/src/index.ts` - Exports all new modules
- `apps/web-vite/app/lib/data-layer/runtime.ts` - createWebRuntime() bridging Start server functions
- `apps/web-vite/app/routes/__root.tsx` - QueryClientProvider wrapping Outlet
- `apps/mobile-patient/src/lib/data-layer/runtime.ts` - createMobilePatientRuntime() via tRPC
- `apps/mobile-patient/src/components/providers/QueryProvider.tsx` - Updated to use createDataLayerQueryClient()
- `apps/mobile-patient/package.json` - Added @khanect/data-layer dep
- `apps/mobile-staff/src/lib/data-layer/runtime.ts` - createMobileStaffRuntime() via tRPC
- `apps/mobile-staff/src/components/providers/QueryProvider.tsx` - New QueryProvider using createDataLayerQueryClient()
- `apps/mobile-staff/src/app/_layout.tsx` - Wraps Slot with QueryProvider
- `apps/mobile-staff/package.json` - Added @khanect/data-layer + @tanstack/react-query deps
- `apps/web-vite/app/routes/_authenticated.dashboard.tsx` - Migrated to useScheduleWindowQuery + useTenantSessionQuery
- `apps/mobile-patient/src/app/(tabs)/appointments.tsx` - Migrated to useScheduleWindowQuery + useSetScheduleEventStatusMutation
- `apps/mobile-staff/src/app/(tabs)/schedule.tsx` - Migrated to useScheduleWindowQuery

## Decisions Made
- Used `queryOptions()` helper from TanStack Query v5 instead of bare `QueryOptions` type, since `staleTime` is not on the base type
- Cast hook return to `UndefinedInitialDataOptions` to preserve full TypeScript return type inference
- `createWebRuntime` lives in surface-local `apps/web-vite/app/lib/data-layer/runtime.ts`, not in `@khanect/data-layer`, to keep the package portable
- Singleton runtime at module scope (not inside components) to avoid React Query cache invalidation from runtime identity changes

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] TanStack Query v5 type incompatibility with QueryOptions**
- **Found during:** Task 1 (Create shared query-option builders)
- **Issue:** `QueryOptions<T>` type from TanStack Query v5 does not accept `staleTime` field, and `queryKey` is `readonly unknown[] | undefined` which is incompatible with `useQuery()`
- **Fix:** Switched to `queryOptions<T>()` helper function (which returns `DefinedInitialDataOptions`) and cast hook arguments to `UndefinedInitialDataOptions<T>` for correct return types
- **Files modified:** all 4 query-options/hooks files in data-layer
- **Verification:** `tsc --noEmit` passes for web-vite, all tests pass
- **Committed in:** a052161f6 (Task 2 commit, alongside adapter changes)

**2. [Rule 1 - Bug] createWebRuntime exported from wrong location**
- **Found during:** Task 3 (Consume shared hooks in dashboard)
- **Issue:** Dashboard imported `createWebRuntime` from `@khanect/data-layer` but the factory lives in the surface-local adapter file
- **Fix:** Changed dashboard import to `../lib/data-layer/runtime`
- **Files modified:** apps/web-vite/app/routes/_authenticated.dashboard.tsx
- **Verification:** `tsc --noEmit` passes
- **Committed in:** 7ce214502 (Task 3 commit)

---

**Total deviations:** 2 auto-fixed (both Rule 1 - type/import bugs)
**Impact on plan:** Both fixes essential for TypeScript correctness. No scope creep.

## Issues Encountered
- Pre-existing mobile-patient test failures (3 test files failing with `@khanect/api-client` package entry resolution error) confirmed present before this plan's changes and are out of scope.

## Known Stubs
- `listFormOptions()` in mobile-patient and mobile-staff runtime adapters returns empty `{ patients: [], providers: [] }` — form options for schedule creation are not exposed in the initial migration slice. These stubs are intentional; the schedule creation UI on mobile uses legacy tRPC paths not yet migrated to the data-layer.

## Next Phase Readiness
- `@khanect/data-layer` hooks are operational on all 3 surfaces
- Runtime adapter pattern established for extending to additional domains (patients, billing, compliance)
- Phase 26 file-based routing can leverage the session hook for auth guards
- Mobile data alignment (Phase 32) can extend the runtime adapters with delta sync

## Self-Check: PASSED

All key files verified present on disk:
- packages/data-layer/src/tenant/query-options.ts FOUND
- packages/data-layer/src/tenant/hooks.ts FOUND
- packages/data-layer/src/schedule/query-options.ts FOUND
- packages/data-layer/src/schedule/hooks.ts FOUND
- apps/web-vite/app/lib/data-layer/runtime.ts FOUND
- apps/mobile-patient/src/lib/data-layer/runtime.ts FOUND
- apps/mobile-staff/src/lib/data-layer/runtime.ts FOUND
- apps/mobile-staff/src/components/providers/QueryProvider.tsx FOUND

All task commits verified in git log:
- 51658ba8c (Task 1) FOUND
- a052161f6 (Task 2) FOUND
- 7ce214502 (Task 3) FOUND

---
*Phase: 25-multi-tenant-data-layer*
*Completed: 2026-03-26*
