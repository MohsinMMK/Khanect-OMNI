---
phase: 26-file-based-routing
plan: "04"
subsystem: ui
tags: [tanstack-router, react-query, valibot, provider, web-vite]
requires:
  - phase: 26-01
    provides: role-gated layout routes and AppShell persona structure
  - phase: 26-03a
    provides: patients data-layer contracts and tenant-safe patient routes
provides:
  - provider route configs for dashboard, patients, patient detail, schedule, and settings
  - provider lazy route components using suspense query patterns
  - provider route verification artifact for shared schedule contract usage
affects: [26-08, routeTree, provider persona, shared route typing]
tech-stack:
  added: []
  patterns: [ensureQueryData loaders, useSuspenseQuery lazy components, manual route tree maintenance]
key-files:
  created:
    - apps/web-vite/app/routes/__tests__/provider-routes.test.ts
  modified:
    - apps/web-vite/app/routes/_authenticated._provider.provider.tsx
    - apps/web-vite/app/routes/_authenticated._provider.provider.lazy.tsx
    - apps/web-vite/app/routes/_authenticated._provider.provider.patients.tsx
    - apps/web-vite/app/routes/_authenticated._provider.provider.patients.lazy.tsx
    - apps/web-vite/app/routes/_authenticated._provider.provider.patients.$id.tsx
    - apps/web-vite/app/routes/_authenticated._provider.provider.patients.$id.lazy.tsx
    - apps/web-vite/app/routes/_authenticated._provider.provider.schedule.tsx
    - apps/web-vite/app/routes/_authenticated._provider.provider.schedule.lazy.tsx
    - apps/web-vite/app/routes/_authenticated._provider.provider.settings.tsx
    - apps/web-vite/app/routes/_authenticated._provider.provider.settings.lazy.tsx
    - apps/web-vite/app/routeTree.gen.ts
key-decisions:
  - "Provider routes follow the same ensureQueryData plus useSuspenseQuery pattern as admin routes."
  - "The repo's broken TanStack Router CLI path assumption was handled with manual routeTree.gen.ts maintenance, matching prior Phase 26 summaries."
  - "Shared Phase 26 type blockers were repaired as Rule 1 and Rule 3 fixes so 26-04 could satisfy its typecheck gate."
patterns-established:
  - "Provider patient detail validates UUID params with Valibot before prefetching detail data."
  - "Provider schedule and dashboard both reuse scheduleWindowQueryOptions instead of bespoke fetching."
requirements-completed: [ROUTE-01]
duration: 25 min
completed: 2026-03-27
---

# Phase 26 Plan 04: Provider Routes Summary

**Provider dashboard, patients, patient detail, schedule, and settings routes wired into TanStack Start with shared data-layer query patterns and repaired route typing blockers**

## Performance

- **Duration:** 25 min
- **Started:** 2026-03-27T10:05:00Z
- **Completed:** 2026-03-27T10:30:00Z
- **Tasks:** 1
- **Files modified:** 20

## Accomplishments

- Completed all 5 provider route configs and 5 lazy components under the provider layout.
- Added a focused provider route verification test covering shared schedule contract usage and Valibot param validation.
- Cleared the `@khanect/web-vite` typecheck gate by repairing shared Phase 26 route-tree and runtime typing blockers.

## Task Commits

Each task was committed atomically:

1. **Task 1: Create 5 provider leaf routes with ensureQueryData loaders and useSuspenseQuery components** - not committed in this session

## Files Created/Modified

- `apps/web-vite/app/routes/__tests__/provider-routes.test.ts` - provider route contract regression checks
- `apps/web-vite/app/routes/_authenticated._provider.provider.tsx` - provider dashboard loader
- `apps/web-vite/app/routes/_authenticated._provider.provider.lazy.tsx` - provider dashboard component
- `apps/web-vite/app/routes/_authenticated._provider.provider.patients.tsx` - provider patients loader
- `apps/web-vite/app/routes/_authenticated._provider.provider.patients.lazy.tsx` - provider patients list component
- `apps/web-vite/app/routes/_authenticated._provider.provider.patients.$id.tsx` - provider patient detail loader and param validation
- `apps/web-vite/app/routes/_authenticated._provider.provider.patients.$id.lazy.tsx` - provider patient detail component
- `apps/web-vite/app/routes/_authenticated._provider.provider.schedule.tsx` - provider schedule loader
- `apps/web-vite/app/routes/_authenticated._provider.provider.schedule.lazy.tsx` - provider schedule component
- `apps/web-vite/app/routes/_authenticated._provider.provider.settings.tsx` - provider settings loader
- `apps/web-vite/app/routes/_authenticated._provider.provider.settings.lazy.tsx` - provider settings component
- `apps/web-vite/app/routeTree.gen.ts` - manually maintained route tree aligned to current route inventory

## Decisions Made

- Provider routes were kept consistent with the admin route pattern rather than inventing provider-specific fetching abstractions.
- The broken CLI regeneration path was treated as an existing project constraint and handled with manual route-tree maintenance.
- Shared typecheck blockers were fixed immediately because they directly blocked `26-04` acceptance verification.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Provider dashboard used schedule fields not present in the shared contract**
- **Found during:** Task 1
- **Issue:** The lazy dashboard component referenced non-contract fields like `patient_name` and `start_time`.
- **Fix:** Switched the provider dashboard to shared `scheduledAt` and `patientId` fields from the mapped schedule contract.
- **Files modified:** `apps/web-vite/app/routes/_authenticated._provider.provider.lazy.tsx`
- **Verification:** `pnpm --filter @khanect/web-vite exec vitest run app/routes/__tests__/provider-routes.test.ts`
- **Committed in:** not committed in this session

**2. [Rule 3 - Blocking] TanStack Router CLI regeneration did not work in this repo**
- **Found during:** Task 1 verification
- **Issue:** The CLI still resolved `src/routes` instead of `app/routes`, matching the blocker documented in earlier Phase 26 summaries.
- **Fix:** Repaired `app/routeTree.gen.ts` manually to match the current route inventory.
- **Files modified:** `apps/web-vite/app/routeTree.gen.ts`
- **Verification:** `pnpm --filter @khanect/web-vite run typecheck`
- **Committed in:** not committed in this session

**3. [Rule 3 - Blocking] Shared Phase 26 runtime and route typing errors blocked 26-04 acceptance**
- **Found during:** Task 1 verification
- **Issue:** `typecheck` failed in route links/navigation, tenant redirects, runtime domain completeness, and server-function typing.
- **Fix:** Repaired the affected route-call sites, filled missing runtime domains, and normalized server/runtime result shapes so `@khanect/web-vite` could typecheck successfully.
- **Files modified:** multiple shared files under `apps/web-vite/app/components`, `apps/web-vite/app/lib`, and `apps/web-vite/app/routes`
- **Verification:** `pnpm --filter @khanect/web-vite run typecheck`
- **Committed in:** not committed in this session

---

**Total deviations:** 3 auto-fixed (1 bug, 2 blocking)
**Impact on plan:** All deviations were necessary to satisfy the plan's verification gate. Scope remained within Phase 26 routing and typing repair.

## Issues Encountered

- The repo's router generation workflow is still partially manual because the CLI does not honor the `app/routes` layout in this project.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Wave 3 is complete and `26-04` now has its required summary artifact.
- Phase 26 can proceed to Wave 4 / `26-08` integration verification next.

---
*Phase: 26-file-based-routing*
*Completed: 2026-03-27*
