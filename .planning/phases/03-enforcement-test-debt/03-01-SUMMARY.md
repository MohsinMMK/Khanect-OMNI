---
phase: "03-enforcement-test-debt"
plan: "01"
subsystem: auth
tags: [jwt, middleware, tenant, supabase, 403, revoked]

requires:
  - phase: ""
    provides: ""
provides:
  - Explicit revoked-user checks in tenantFunctionMiddleware and jwtInterceptorMiddleware
  - profiles.status migration for account lifecycle management
  - 403 responses for inactive/revoked users before protected route handlers execute
affects:
  - auth
  - middleware
  - server-fns

tech-stack:
  added: []
  patterns:
    - "Set statusCode = 403 on thrown errors for revoked/inactive accounts"
    - "Check profile.status and app_metadata.revoked before downstream handlers"

key-files:
  created:
    - supabase/migrations/20260415030000_profile_status.sql
  modified:
    - apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts
    - apps/web-vite/app/lib/server-fns/middleware/jwt-interceptor.ts
    - apps/web-vite/app/lib/server-fns/middleware/tenant-context.test.ts
    - apps/web-vite/app/lib/server-fns/middleware/jwt-interceptor.test.ts
    - apps/web-vite/app/lib/server-fns/tenant.test.ts

key-decisions:
  - "Reuse existing 'Access denied: account inactive' safe message for all blocked statuses to keep client handling uniform"
  - "Attach numeric statusCode to thrown errors so auth error boundaries can distinguish 401 from 403"

patterns-established:
  - "Middleware gate pattern: validate JWT → check revocation → check tenant status → throw 403 with safe message"

requirements-completed:
  - AUTH-07

duration: 25min
completed: 2026-04-16
---

# Phase 03-01: Revoked User Middleware Gates Summary

**Added revoked-user gates to JWT interceptor and tenant middleware, ensuring 403 denials for inactive or revoked users before any protected route handler executes.**

## Performance

- **Duration:** ~25 min
- **Started:** 2026-04-16T02:23:40+05:30
- **Completed:** 2026-04-16T02:51:00+05:30
- **Tasks:** 4
- **Files modified:** 5

## Accomplishments

- `tenantFunctionMiddleware` now rejects requests for profiles with non-active status (revoked, suspended, inactive) with a safe 403 error.
- `jwtInterceptorMiddleware` now rejects requests when `app_metadata.revoked` is true with a safe 403 error.
- `profiles.status` column migration ensures existing rows default to active and supports fast lookups via index.
- Tests cover active, revoked, suspended, and inactive scenarios for both middleware paths.

## Task Commits

Each task was committed atomically (new work required for Tasks 1 and 3; Tasks 2 and 4 were already present in the base repository):

1. **Task 1: Add profile.status check to tenantFunctionMiddleware** — `4f2dec332` (fix(03-01): return 403 for revoked users in JWT path of tenant middleware)
2. **Task 2: Add profiles.status migration** — pre-existing in `a68f864b5`
3. **Task 3: Add app_metadata.revoked check to jwtInterceptorMiddleware** — `b2f9c38e0` (fix(03-01): attach 403 statusCode to jwt interceptor revoked error)
4. **Task 4: Add tests for revoked user scenarios** — pre-existing in `a68f864b5`

**Plan metadata commit:** `4f2dec332` / `b2f9c38e0`

## Files Created/Modified

- `supabase/migrations/20260415030000_profile_status.sql` — Adds `status text DEFAULT 'active'`, index, and backfill.
- `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts` — Profile status checks with 403 throws for revoked/suspended/inactive.
- `apps/web-vite/app/lib/server-fns/middleware/jwt-interceptor.ts` — `app_metadata.revoked` check with 403 throw.
- `apps/web-vite/app/lib/server-fns/middleware/tenant-context.test.ts` — Tests for active, revoked, suspended, and inactive JWT validation paths.
- `apps/web-vite/app/lib/server-fns/middleware/jwt-interceptor.test.ts` — Tests for `isSessionRevoked` helper.
- `apps/web-vite/app/lib/server-fns/tenant.test.ts` — Tests for revoked and suspended profile statuses in session resolution.

## Decisions Made

- Kept the safe error message `"Access denied: account inactive"` uniform across all blocked statuses and both middleware layers.
- Used `statusCode = 403` on thrown Errors to align with existing auth error-classification logic.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug Fix] JWT path in tenantFunctionMiddleware returned 401 instead of 403 for revoked users**
- **Found during:** Task 1 (profile.status check verification)
- **Issue:** When `validateJwtAndGetContext` returned `ctx: null` with reason `"Access denied: account inactive"`, `tenantFunctionMiddleware` fell through to the generic 401 unauthorized error instead of propagating the 403.
- **Fix:** Added an explicit check for the blocked-status reason after JWT validation and throw a 403 error immediately.
- **Files modified:** `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts`
- **Verification:** `pnpm run typecheck` exits 0; `vp test --run tenant-context.test.ts` passes.
- **Committed in:** `4f2dec332` (Task 1 fix)

**2. [Rule 1 - Bug Fix] jwtInterceptorMiddleware error lacked statusCode for consistent denial handling**
- **Found during:** Task 3 (app_metadata.revoked check verification)
- **Issue:** The client-side middleware threw a plain `Error` without a `statusCode`, making it harder for error boundaries to classify the denial consistently with the server-side gate.
- **Fix:** Attached `statusCode = 403` to the thrown `Error` in `jwtInterceptorMiddleware`.
- **Files modified:** `apps/web-vite/app/lib/server-fns/middleware/jwt-interceptor.ts`
- **Verification:** `vp test --run jwt-interceptor.test.ts` passes.
- **Committed in:** `b2f9c38e0` (Task 3 fix)

---

**Total deviations:** 2 auto-fixed (2 bug fixes)  
**Impact on plan:** Both fixes were necessary for correctness and consistent 403 behavior. No scope creep.

## Issues Encountered

- Plan tasks 1, 2, 3, and 4 were largely pre-implemented in the repository (commit `a68f864b5`). Only the JWT-path 403 bug and the missing `statusCode` on the client-side interceptor required new commits.
- An initial `pnpm run typecheck` run reported transient unrelated TypeScript errors; a re-run cleared them and verification passed cleanly.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- Revoked-user gates are active in both middleware layers.
- Verification (typecheck + tests) passes.
- Ready for downstream auth enforcement phases.

## Self-Check

- [x] `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts` exists and contains status checks + 403 throw.
- [x] `apps/web-vite/app/lib/server-fns/middleware/jwt-interceptor.ts` exists and contains `app_metadata.revoked` check.
- [x] `supabase/migrations/20260415030000_profile_status.sql` exists.
- [x] Test files contain `revoked` and `inactive` matches.
- [x] Commits `4f2dec332` and `b2f9c38e0` are present in `git log`.

## Self-Check: PASSED

---
*Phase: 03-enforcement-test-debt*  
*Completed: 2026-04-16*
