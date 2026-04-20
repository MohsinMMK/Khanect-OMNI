---
phase: 03-enforcement-test-debt
plan: 02
subsystem: auth
tags: [openfga, authorization, enforcement, shadow, admin, rbac]

requires:
  - phase: 03-enforcement-test-debt
    provides: OpenFGA client, middleware, and route access utilities

provides:
  - Route-pattern based authorization mode resolution (`getAuthorizationModeForRoute`)
  - Middleware integration that passes per-route mode to `checkAuthorization`
  - Enforce mode for admin CRUD routes (`/admin/*`, `/patients`, `/staff`, `/documents`, `/billing`, `/compliance`)
  - Configurable enforce list via `ENFORCE_ROUTES` env var
  - Unit tests for route mode resolution and enforce mode behavior
  - Clean typecheck and test verification

affects:
  - OpenFGA tuple backfill and shadow mode observability
  - Admin route server function authorization hardening

tech-stack:
  added: []
  patterns:
    - "Per-route enforcement: pathname-based mode resolution injected into middleware"
    - "Env-extensible allowlist: `ENFORCE_ROUTES` comma-separated paths"
    - "403-safe deny: enforce mode returns `allowed: false` with safe fallback reason"

key-files:
  created: []
  modified:
    - apps/web-vite/app/lib/auth/check.ts
    - apps/web-vite/app/lib/server-fns/middleware/authorization.ts
    - apps/web-vite/app/lib/auth/check.test.ts
    - apps/web-vite/app/components/dashboard/DashboardGrid.tsx
    - apps/web-vite/app/routes/_authenticated.dashboard.test.tsx

key-decisions:
  - "Retain prior commit `a31cf840b` for core implementation; focused execution on verification and blocking-fixes"
  - "Used `getRequestHeader('referer')` to resolve pathname in server function middleware (existing pattern)"
  - "Applied GSD Rule 3 to fix pre-existing type errors that blocked `pnpm run typecheck`"

patterns-established:
  - "Route-pattern allowlist: default enforce set + env override, prefix and exact-match semantics"
  - "Middleware mode injection: `getAuthorizationModeForRoute(pathname)` -> `checkAuthorization({ mode })`"

requirements-completed:
  - AUTH-07

duration: 25min
completed: 2026-04-16
---

# Phase 03 Plan 02: OpenFGA Per-Route Enforcement Rollout Summary

**Route-pattern allowlist wired into authorization middleware with enforce mode piloted on admin CRUD routes, verified with clean typecheck and passing tests.**

## Performance

- **Duration:** 25 min
- **Started:** 2026-04-16T02:23:40+05:30
- **Completed:** 2026-04-16T02:47:00+05:30
- **Tasks:** 4
- **Files modified:** 5

## Accomplishments

- Admin CRUD routes now resolve to `enforce` mode while all other routes remain in `shadow`
- `getAuthorizationModeForRoute` supports an optional `ENFORCE_ROUTES` env var for runtime expansion
- Middleware passes the resolved mode to `checkAuthorization`, ensuring 403-safe denials in enforce mode
- All relevant unit tests pass (17 in `check.test.ts`, 3 in `route-access.test.ts`)
- Typecheck exits cleanly after resolving pre-existing type errors

## Task Commits

Each task was committed atomically:

1. **Task 1: Create route-pattern enforce list utility** — `a31cf840b` (feat)
2. **Task 2: Wire route mode into authorization middleware** — `a31cf840b` (feat)
3. **Task 3: Add tests for enforce mode on admin routes** — `a31cf840b` (feat) + `65c0c63b2` (test: reset modules in auth check test for clean mocks)
4. **Task 4: Verify no regressions on existing routes** — `c7222a277` (fix: resolve pre-existing type errors for clean verification)

## Files Created/Modified

- `apps/web-vite/app/lib/auth/check.ts` — `getAuthorizationModeForRoute` helper with default enforce routes and `ENFORCE_ROUTES` env support
- `apps/web-vite/app/lib/server-fns/middleware/authorization.ts` — imports `getAuthorizationModeForRoute`, resolves pathname from request referer, passes mode to `checkAuthorization`
- `apps/web-vite/app/lib/auth/check.test.ts` — tests for route mode resolution and enforce mode behavior; added `vi.resetModules()` for clean mock isolation
- `apps/web-vite/app/components/dashboard/DashboardGrid.tsx` — fixed `react-grid-layout` v2 API usage (`dragConfig`, `resizeConfig`, `useContainerWidth`, `width` prop)
- `apps/web-vite/app/routes/_authenticated.dashboard.test.tsx` — removed unused `dataLayerMockFactory` import

## Decisions Made

- Followed the existing pattern of resolving pathname from the `referer` header in server function middleware
- Kept the prior implementation commit (`a31cf840b`) intact; execution focused on verification, test hygiene, and resolving blocking type errors

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 — Blocking] Fixed pre-existing type errors preventing `pnpm run typecheck` from passing**
- **Found during:** Task 4 (verification)
- **Issue:** `DashboardGrid.tsx` used deprecated `react-grid-layout` v1 props (`isDraggable`, `isResizable`, `draggableHandle`, `resizeHandles`) and was missing the required `width` prop; `_authenticated.dashboard.test.tsx` had an unused import
- **Fix:** Migrated `DashboardGrid.tsx` to v2 API (`dragConfig`, `resizeConfig`, `useContainerWidth`, `width`) and removed the stale `@ts-expect-error`; removed unused import from the dashboard test
- **Files modified:** `apps/web-vite/app/components/dashboard/DashboardGrid.tsx`, `apps/web-vite/app/routes/_authenticated.dashboard.test.tsx`
- **Verification:** `cd apps/web-vite && pnpm run typecheck` exits 0
- **Committed in:** `c7222a277` (Task 4 verification commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Necessary to satisfy the plan’s required typecheck gate. No scope creep to the OpenFGA enforcement logic.

## Issues Encountered

- `pnpm run typecheck` initially failed due to unrelated pre-existing type errors in `DashboardGrid.tsx` and `_authenticated.dashboard.test.tsx`. These were auto-fixed under GSD Rule 3 so the verification gate could pass.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- Ready to set `OPENFGA_API_URL`, `OPENFGA_STORE_ID`, and `OPENFGA_AUTHORIZATION_MODEL_ID` in the app runtime to activate actual OpenFGA checks
- Shadow-mode logs and metrics are already wired; switching from shadow to enforce on additional routes is now a config-only change via `ENFORCE_ROUTES`

## Self-Check: PASSED

- [x] `apps/web-vite/app/lib/auth/check.ts` contains `getAuthorizationModeForRoute`
- [x] `apps/web-vite/app/lib/server-fns/middleware/authorization.ts` imports and uses `getAuthorizationModeForRoute`
- [x] `apps/web-vite/app/lib/auth/check.test.ts` contains tests for `getAuthorizationModeForRoute` and `/admin/` routes
- [x] `cd apps/web-vite && pnpm exec vp test --run app/lib/config/route-access.test.ts` passes
- [x] `cd apps/web-vite && pnpm exec vp test --run app/lib/auth/check.test.ts` passes
- [x] `cd apps/web-vite && pnpm run typecheck` exits 0
- [x] Commits `a31cf840b`, `65c0c63b2`, and `c7222a277` are present in `git log`
- [x] `03-02-SUMMARY.md` exists at `.planning/phases/03-enforcement-test-debt/03-02-SUMMARY.md`

---
*Phase: 03-enforcement-test-debt*
*Completed: 2026-04-16*
