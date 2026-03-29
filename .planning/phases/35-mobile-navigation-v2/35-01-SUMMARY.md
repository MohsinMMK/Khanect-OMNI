---
phase: 35-mobile-navigation-v2
plan: 01
subsystem: navigation
tags: [expo-router, valibot, deep-link, analytics, mobile, typescript]

# Dependency graph
requires:
  - phase: 32-mobile-data-alignment
    provides: "@khanect/shared package structure, mobile app wiring"
provides:
  - "Shared patient and staff route constants with type-safe unions"
  - "parseDeepLink() for khanect:// scheme with Valibot validation"
  - "createTypedRouter() factory for typed navigation hooks"
  - "NavigationAnalytics contract with createNavigationAnalytics() factory"
  - "Patient app navigation analytics bridge"
  - "51 Wave 0 tests (38 route + deep-link, 13 analytics)"
affects: [35-02-PLAN, 35-03-PLAN, 35-04-PLAN, 35-05-PLAN]

# Tech tracking
tech-stack:
  added: ["valibot (in @khanect/shared)"]
  patterns: ["createNavigationAnalytics factory with silent-failure guarantee", "route constant registries with type unions", "deep-link parsing with Valibot runtime validation"]

key-files:
  created:
    - packages/shared/src/navigation/routes.ts
    - packages/shared/src/navigation/deep-link.ts
    - packages/shared/src/navigation/hooks.ts
    - packages/shared/src/navigation/analytics.ts
    - packages/shared/src/navigation/index.ts
    - packages/shared/src/navigation/__tests__/routes.test.ts
    - packages/shared/src/navigation/__tests__/deep-link.test.ts
    - apps/mobile-patient/src/lib/analytics/navigation.ts
    - apps/mobile-patient/src/lib/analytics/__tests__/navigation.test.ts
  modified:
    - packages/shared/package.json
    - packages/shared/src/index.ts

key-decisions:
  - "Valibot added to @khanect/shared for route param validation (matching migrated stack pattern, no new Zod)"
  - "Navigation barrel export path added to package.json exports map"
  - "hooks.ts provides types and factory only — apps implement actual hooks with Expo Router runtime"
  - "Analytics factory uses try/catch + promise catch for double-layer silent failure"

patterns-established:
  - "Route registries: PATIENT_ROUTES/STAFF_ROUTES as const objects with helper functions"
  - "Deep link parsing: scheme-prefixed URL to { app, route, params } discriminated result"
  - "Navigation analytics: shared contract + app-specific bridge (same pattern as voice analytics)"

requirements-completed: [NAV-01]

# Metrics
duration: 12min
completed: 2026-03-29
---

# Phase 35 Plan 01: Shared Navigation Foundation Summary

**Type-safe route constants, khanect:// deep-link parser with Valibot validation, typed router factory, and navigation analytics contract with patient app bridge**

## Performance

- **Duration:** 12 min
- **Started:** 2026-03-29T10:08:24Z
- **Completed:** 2026-03-29T10:20:18Z
- **Tasks:** 2
- **Files modified:** 11

## Accomplishments
- Shared navigation module in `@khanect/shared` with patient (7 routes) and staff (7 routes) registries, path builders, and route validators
- `parseDeepLink()` handles valid/invalid `khanect://` URLs with Valibot schema validation, returning discriminated `{ success, data/error }` results
- `createTypedRouter()` factory lets each app wrap Expo Router with type-safe route names
- Navigation analytics contract (screen view, timing, gesture, error events) with `createNavigationAnalytics()` factory guaranteeing silent failure
- Patient app bridge follows the same pattern as existing `voiceAnalytics` — fetch-based delivery, fail silently
- 51 total Wave 0 tests: 38 in shared (routes + deep-link), 13 in patient (analytics)

## Task Commits

Each task was committed atomically:

1. **Task 1: Shared navigation module + Wave 0 tests** - `28501ef1d` (feat)
2. **Task 2: Navigation analytics contract + patient bridge** - `ea73ab804` (feat)

## Files Created/Modified
- `packages/shared/src/navigation/routes.ts` - Patient and staff route constants, type unions, path builders, validators
- `packages/shared/src/navigation/deep-link.ts` - `parseDeepLink()` with Valibot validation, `DEEP_LINK_SCHEME` constant
- `packages/shared/src/navigation/hooks.ts` - `TypedRouter` interface, `createTypedRouter()` factory, `DeepLinkHookResult` type
- `packages/shared/src/navigation/analytics.ts` - `NavigationAnalytics` interface, event types, `createNavigationAnalytics()` factory
- `packages/shared/src/navigation/index.ts` - Barrel exports for all navigation utilities
- `packages/shared/src/navigation/__tests__/routes.test.ts` - 17 tests for route constants and helpers
- `packages/shared/src/navigation/__tests__/deep-link.test.ts` - 21 tests for deep-link parsing
- `apps/mobile-patient/src/lib/analytics/navigation.ts` - Patient app navigation analytics bridge
- `apps/mobile-patient/src/lib/analytics/__tests__/navigation.test.ts` - 13 tests for analytics bridge
- `packages/shared/package.json` - Added valibot dependency, navigation export path
- `packages/shared/src/index.ts` - Added navigation module re-export

## Decisions Made
- Valibot added directly to `@khanect/shared` (matching `^1.3.1` from data-layer) instead of Zod, per migrated stack convention
- `hooks.ts` exports types and a factory only, not actual React hooks -- Expo Router runtime is app-specific
- Analytics factory wraps sender in try/catch AND catches promise rejections for double-layer failure protection
- Route param extraction in deep-link parser only supports `[id]` pattern currently; more params can be added as route registries expand

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Built shared package before patient test run**
- **Found during:** Task 2 (analytics test)
- **Issue:** `@khanect/shared/navigation` import failed in patient app tests because `dist/navigation/` did not exist yet
- **Fix:** Ran `pnpm --filter @khanect/shared run build` to compile TypeScript to dist
- **Files modified:** None (dist/ is gitignored)
- **Verification:** Patient analytics tests pass (13/13)
- **Committed in:** ea73ab804 (part of Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Build step is standard workflow, not scope creep.

## Issues Encountered
None

## Known Stubs
None -- all exports are fully implemented with real logic.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Shared navigation contracts ready for both apps to consume
- Deep-link parsing and route typing locked before UI migration
- Analytics primitives ready for shell-level wiring in Plans 02-05
- Staff app needs its own analytics bridge (deferred to Plan 03)

## Self-Check: PASSED

- All 9 created files exist on disk
- Commit `28501ef1d` found (Task 1)
- Commit `ea73ab804` found (Task 2)
- Shared typecheck: clean
- Patient tests: 39 passing (7 files)
- Patient typecheck: clean

---
*Phase: 35-mobile-navigation-v2*
*Completed: 2026-03-29*
