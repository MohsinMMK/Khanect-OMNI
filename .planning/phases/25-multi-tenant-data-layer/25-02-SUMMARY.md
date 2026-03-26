---
phase: 25-multi-tenant-data-layer
plan: 02
subsystem: database
tags: [tanstack-start, createServerFn, createMiddleware, supabase, valibot, tenant-isolation, audit-logging, typescript]

requires:
  - phase: 25-01
    provides: "@khanect/data-layer with Valibot contracts, TanStack Start-capable web-vite runtime"

provides:
  - "getTenantSessionServerFn: real Supabase auth replacing mock auth in _authenticated.tsx"
  - "tenantFunctionMiddleware: shared middleware enforcing tenant+role context for all protected server fns"
  - "auditMutationMiddleware: best-effort DPDP audit sink that never breaks mutation outcomes"
  - "listScheduleWindowServerFn, listScheduleFormOptionsServerFn, setScheduleEventStatusServerFn: first tenant-safe schedule slice"
  - "apps/web-vite/app/lib/server/schedule-data.ts: server-only query helper with explicit .eq('tenant_id', ...) filters"
  - "vitest.config.ts: separate test config avoiding tanstackStart router plugin conflict"

affects:
  - 25-03-tenant-data-hooks
  - 25-04-schedule-slice

tech-stack:
  added: []
  patterns:
    - "createServerFn({ method: 'GET'/'POST' }).middleware([...]).inputValidator(...).handler(...) chain for all protected server fns"
    - "createMiddleware({ type: 'function' }).server(async ({ next, context }) => ...) for tenant + audit middleware"
    - "Audit sink: always catch and suppress audit write errors — never rethrow"
    - "Explicit .eq('tenant_id', tenantId) in every server-only query for defense-in-depth alongside RLS"
    - "vitest.config.ts separate from vite.config.ts to avoid tanstackStart router plugin during test runs"
    - "tsconfig paths: @khanect/data-layer, valibot, @tanstack/react-query point to node_modules for type resolution without build step"

key-files:
  created:
    - apps/web-vite/app/lib/server-fns/tenant.ts
    - apps/web-vite/app/lib/server-fns/tenant.test.ts
    - apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts
    - apps/web-vite/app/lib/server-fns/middleware/audit.ts
    - apps/web-vite/app/lib/server-fns/schedule.ts
    - apps/web-vite/app/lib/server-fns/schedule.test.ts
    - apps/web-vite/app/lib/server/schedule-data.ts
    - apps/web-vite/vitest.config.ts
  modified:
    - apps/web-vite/app/routes/_authenticated.tsx
    - apps/web-vite/app/routes/_authenticated.dashboard.tsx
    - apps/web-vite/app/lib/supabase/server.ts
    - apps/web-vite/tsconfig.json
    - apps/web-vite/vite.config.ts
    - apps/web-vite/package.json

key-decisions:
  - "Separate vitest.config.ts from vite.config.ts prevents tanstackStart router plugin from scanning routes during test runs"
  - "inputValidator() is the correct TanStack Start chain method (not validator())"
  - "Tenant context passed via middleware context object; cast through 'unknown' for type safety without full generics"
  - "data-layer type resolution uses tsconfig paths pointing to web-vite's node_modules copies of valibot/react-query"
  - "Supabase typed client lacks audit_log table schema — use any cast for insert to unblock without changing DB schema"

patterns-established:
  - "Server function chain: createServerFn + .middleware([tenantFunctionMiddleware]) + .inputValidator(v.parse(...)) + .handler"
  - "Mutation chain adds auditMutationMiddleware after tenantFunctionMiddleware"
  - "getTenantSessionOrRedirect() is the testable core logic; getTenantSessionServerFn wraps it for routing"
  - "Test mocks use 'as unknown as ReturnType<typeof createSupabaseServerClient>' for mock Supabase objects"

requirements-completed:
  - DATA-01
  - DATA-04

duration: 11min
completed: 2026-03-26
---

# Phase 25 Plan 02: Server Function Integration Summary

**`createServerFn`-based tenant-session resolution, reusable tenant/audit middleware, and first schedule slice in `apps/web-vite` — mock auth removed, real Supabase JWT auth wired, all 11 tests pass, typecheck clean.**

## Performance

- **Duration:** ~11 min
- **Started:** 2026-03-26T08:12:06Z
- **Completed:** 2026-03-26T08:23:10Z
- **Tasks:** 3
- **Files modified:** 15

## Accomplishments

- Replaced `const isAuthenticated = true` mock in `_authenticated.tsx` with `getTenantSessionServerFn` calling Supabase auth + profiles table and redirecting to `/login` on failure
- Created `tenantFunctionMiddleware` using `createMiddleware({ type: 'function' })` that enforces `tenantId` + `role` with explicit `'Tenant context is required'` error string
- Created `auditMutationMiddleware` with best-effort `logAuditEvent` — audit failures are always caught and logged but never rethrown (DPDP compliance principle preserved)
- Implemented `listScheduleWindowServerFn`, `listScheduleFormOptionsServerFn`, `setScheduleEventStatusServerFn` — all derive tenant scope from middleware context, never from client props
- `schedule-data.ts` applies explicit `.eq('tenant_id', tenantId)` on every query as defense-in-depth alongside RLS
- Updated dashboard route to call `listScheduleWindowServerFn` for real data instead of placeholder text
- Created separate `vitest.config.ts` that excludes `tanstackStart()` Vite plugin to unblock test runs
- Fixed tsconfig to resolve `@khanect/data-layer`, `valibot`, `@tanstack/react-query` for in-source type checking

## Task Commits

1. **Task 1 (TDD): Replace mock auth with real tenant-session server function** - `e8e34b81a` (feat)
2. **Task 2: Add tenant and audit middleware** - `621babc4d` (feat)
3. **Task 3 RED: Failing schedule tests** - `ca2eff03c` (test)
4. **Task 3 GREEN: Implement schedule server functions + typecheck fixes** - `02b06a820` (feat)

## Files Created/Modified

- `apps/web-vite/app/lib/server-fns/tenant.ts` — `getTenantSessionOrRedirect` + `getTenantSessionServerFn`
- `apps/web-vite/app/lib/server-fns/tenant.test.ts` — 4 tests: unauthenticated redirect, valid session, no tenant error, isSuperAdmin flag
- `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts` — `tenantFunctionMiddleware` with `createMiddleware`
- `apps/web-vite/app/lib/server-fns/middleware/audit.ts` — `auditMutationMiddleware` + `logAuditEvent` with non-rethrow pattern
- `apps/web-vite/app/lib/server-fns/schedule.ts` — 3 schedule server functions using middleware chain
- `apps/web-vite/app/lib/server-fns/schedule.test.ts` — 7 tests: missing-tenant rejection (all 3 fns) + tenant-scoped success
- `apps/web-vite/app/lib/server/schedule-data.ts` — server-only data helpers ported from scheduleData.ts with explicit tenant filters
- `apps/web-vite/vitest.config.ts` — minimal config without router plugin for test runs
- `apps/web-vite/app/routes/_authenticated.tsx` — replaced mock with `getTenantSessionServerFn`
- `apps/web-vite/app/routes/_authenticated.dashboard.tsx` — calls `listScheduleWindowServerFn` in loader
- `apps/web-vite/tsconfig.json` — added `@khanect/data-layer` path alias + valibot/react-query type resolution
- `apps/web-vite/vite.config.ts` — added `@khanect/data-layer` source alias for dev
- `apps/web-vite/package.json` — updated test scripts to use vitest.config.ts
- `apps/web-vite/app/lib/supabase/server.ts` — added `/// <reference types="vite/client" />`

## Decisions Made

- `inputValidator()` (not `validator()`) is the correct TanStack Start v1.167 chain method after `.middleware()`
- Separate `vitest.config.ts` avoids a `tanstackStart()` plugin conflict that causes test runs to fail with "ENOENT: src/app/routes"
- Tenant context in middleware is typed via cast (`context as unknown as { ... }`) because TanStack Start middleware generics are complex to thread through the full chain without significant boilerplate
- Used `any` cast for Supabase insert of audit_log — the untyped client returns `never` for unknown tables; pragmatic fix that keeps runtime correctness while unblocking typecheck

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] vitest.config.ts missing (tanstackStart router plugin conflict)**
- **Found during:** Task 1 (first test run)
- **Issue:** Running `vitest run` with `vite.config.ts` triggered the `tanstackStart()` plugin which tried to scan `src/app/routes` (doesn't exist), crashing all tests
- **Fix:** Created `vitest.config.ts` with minimal config using only `@vitejs/plugin-react`, no router plugin. Updated package.json test scripts to use it.
- **Files modified:** `apps/web-vite/vitest.config.ts`, `apps/web-vite/package.json`, `apps/web-vite/vite.config.ts`
- **Committed in:** e8e34b81a (Task 1 commit)

**2. [Rule 3 - Blocking] tsconfig missing @khanect/data-layer path alias**
- **Found during:** Task 1 (typecheck)
- **Issue:** `apps/web-vite/tsconfig.json` had no `@khanect/data-layer` path — TypeScript couldn't find the module even though Vite resolved it fine
- **Fix:** Added `@khanect/data-layer`, `valibot`, `@tanstack/react-query` path entries pointing to node_modules and source files
- **Files modified:** `apps/web-vite/tsconfig.json`
- **Committed in:** 02b06a820 (Task 3 commit)

---

**Total deviations:** 2 auto-fixed (both Rule 3 blocking)
**Impact on plan:** Both necessary infrastructure fixes. No scope creep.

## Issues Encountered

- TanStack Start v1.167: `createServerFn` chain uses `inputValidator()` not `validator()`. TypeScript caught this; fixed immediately.
- Supabase untyped client: `from('audit_log').insert(...)` and `.update({status})` return `never` without a generated schema — required `any` casts in audit.ts and schedule-data.ts.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- `getTenantSessionServerFn` and all schedule server functions are ready for Phase 25-03 (tenant-data-hooks) to consume
- `tenantFunctionMiddleware` and `auditMutationMiddleware` are reusable by any future server function
- `schedule-data.ts` server-only helpers are ready to be wired to TanStack Query in Phase 25-03
- No blockers identified

## Known Stubs

None — all three server functions are fully wired to real Supabase queries. The dashboard route shows actual event counts from `listScheduleWindowServerFn`.

## Self-Check: PASSED

All key files verified present below.

---
*Phase: 25-multi-tenant-data-layer*
*Completed: 2026-03-26*
