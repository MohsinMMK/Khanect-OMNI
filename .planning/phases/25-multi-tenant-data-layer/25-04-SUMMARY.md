---
phase: 25-multi-tenant-data-layer
plan: "04"
subsystem: data-layer
tags:
  - testing
  - anti-regression
  - documentation
  - valibot
  - multi-tenant

dependency_graph:
  requires:
    - 25-02
    - 25-03
  provides:
    - anti-regression guardrail for migrated-stack Valibot usage
    - hook and runtime adapter test coverage
    - package usage documentation
  affects:
    - packages/data-layer
    - apps/web-vite

tech_stack:
  added: []
  patterns:
    - Anti-regression script pattern for import-policy enforcement
    - TDD hook export assertions with vi.importActual for unmocked integration

key_files:
  created:
    - packages/data-layer/src/__tests__/hooks.test.ts (extended)
    - apps/web-vite/app/lib/data-layer/runtime.test.ts
    - scripts/check-migrated-stack-validators.mjs
    - packages/data-layer/README.md
  modified:
    - package.json (added verify:data-layer script)

decisions:
  - Session bootstrapper (tenant.ts) exempted from tenantFunctionMiddleware check via supabase.auth.getUser heuristic
  - Hook export assertions use vi.importActual to test real (unmocked) query-option builders alongside mocked hook tests

metrics:
  duration: "6min"
  completed: "2026-03-26"
  tasks: 3
  files: 5
---

# Phase 25 Plan 04: Verification and Anti-Regression Layer Summary

**One-liner:** Anti-regression guardrail, focused hook+runtime tests, and usage docs lock the Phase 25 Valibot-first tenant-safe data layer against drift.

## What Was Built

### Task 1: Focused tests for shared hooks and runtime adapters

Extended `packages/data-layer/src/__tests__/hooks.test.ts` to cover:
- Hook export assertions (all four hooks verified as callable functions)
- Unmocked `scheduleWindowQueryOptions` integration: stable query key `['schedule', 'window', input]` and `staleTime: 30_000`
- Unmocked `tenantSessionQueryOptions` integration: stable key `['tenant', 'session']`
- Unmocked `setScheduleEventStatusMutationOptions` shape: has `mutationFn`
- All four hook exports (`useTenantSessionQuery`, `useScheduleWindowQuery`, `useScheduleFormOptionsQuery`, `useSetScheduleEventStatusMutation`) verified

Created `apps/web-vite/app/lib/data-layer/runtime.test.ts` to cover:
- `tenant.getSession` delegates to `getTenantSessionServerFn`
- Unauthenticated redirect returns `null` (catch branch)
- `schedule.listWindow` delegates to `listScheduleWindowServerFn` with `{ data: input }`
- Server-local fields (patientName, startTime, etc.) are stripped by the adapter mapping
- `schedule.listFormOptions` delegates to `listScheduleFormOptionsServerFn`
- `schedule.setStatus` delegates to `setScheduleEventStatusServerFn` and echoes back reconciled event

**Test counts after Task 1:**
- `packages/data-layer`: 19 tests (5 contracts + 14 hooks)
- `apps/web-vite`: 21 tests (4 dashboard + 7 schedule + 4 tenant + 6 runtime adapter)

### Task 2: Anti-regression validation script

Created `scripts/check-migrated-stack-validators.mjs` (170 lines) with two checks:

1. **Zod absence check**: Scans all `.ts`/`.tsx` source files under `apps/web-vite` and `packages/data-layer` for `from 'zod'` imports. Test files excluded (they may reference zod in assertions). Exits 1 on any match.

2. **Server function middleware check**: Scans `apps/web-vite/app/lib/server-fns/` (excluding `middleware/` subdirectory) for:
   - Files using `createServerFn` without `tenantFunctionMiddleware` — flagged unless the file is a direct auth resolver (contains `supabase.auth.getUser()`). This exemption handles `tenant.ts` which is itself the session bootstrapper.
   - Files using POST `createServerFn` without `auditMutationMiddleware` — all mutation server functions must have audit coverage.

Added `"verify:data-layer": "node scripts/check-migrated-stack-validators.mjs"` to root `package.json`.

### Task 3: Package README

Created `packages/data-layer/README.md` (167 lines) with sections:
- **Runtime Adapters**: Table of surfaces and adapter locations with usage examples for web and mobile
- **Tenant Guarantees**: Explains two-level enforcement (middleware + RLS) and why adapters cannot bypass tenant scope
- **Validation Rules**: Documents Valibot mandate, references guardrail script, shows contract extension pattern
- **Query Client Factory**: Documents `createDataLayerQueryClient()` usage
- **First Vertical Slice**: Full table from contracts through adapters, plus extension guide for adding new domains

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Fixed pre-existing missing valibot link in apps/web-vite**
- **Found during:** Task 1 verification (running `pnpm --dir apps/web-vite run test:run`)
- **Issue:** `tenant.test.ts` (pre-existing from Phase 25-02) failed with "Cannot find package 'valibot'" because pnpm had not linked the valibot package into `apps/web-vite/node_modules/` even though it was in `package.json`
- **Fix:** Ran `pnpm install` at workspace root; re-synced lockfile symlinks
- **Files modified:** `pnpm-lock.yaml` (lock sync only, no version changes)
- **Commit:** ac624a7f5

**2. [Rule 1 - Bug] Refined server-function middleware check to exempt session bootstrapper**
- **Found during:** Task 2 — first run of the guardrail script
- **Issue:** The initial check flagged `tenant.ts` for lacking `tenantFunctionMiddleware` because it calls `createServerFn` but directly resolves the session (it IS the session resolver)
- **Fix:** Added `DIRECT_AUTH_RESOLVER_RE` exemption: files that call `supabase.auth.getUser()` inline are exempt from the tenant middleware requirement
- **Files modified:** `scripts/check-migrated-stack-validators.mjs`
- **Not a separate commit:** Fixed inline before the Task 2 commit

## Known Stubs

None — all created artifacts are fully wired and verified.

## Verification Results

- `pnpm run verify:data-layer`: PASS (3/3 checks)
- `pnpm --filter @khanect/data-layer exec vitest run`: PASS (19/19 tests)
- `pnpm --dir apps/web-vite run test:run`: PASS (21/21 tests)
- `rg -n "from 'zod'" apps/web-vite packages/data-layer`: No matches

## Commits

| Hash | Type | Description |
|------|------|-------------|
| ac624a7f5 | test | Add focused tests for shared hooks and web runtime adapter |
| c4de52752 | feat | Add anti-regression validator for migrated-stack schemas and middleware |
| b84d1ef8b | docs | Add @khanect/data-layer README with usage guide and anti-drift rules |

## Self-Check: PASSED

- `packages/data-layer/src/__tests__/hooks.test.ts` — exists, contains `useScheduleWindowQuery`
- `apps/web-vite/app/lib/data-layer/runtime.test.ts` — exists, references `listScheduleWindowServerFn`
- `scripts/check-migrated-stack-validators.mjs` — exists, contains `apps/web-vite` and `packages/data-layer`
- `packages/data-layer/README.md` — exists, contains all 4 required sections
- `package.json` — contains `verify:data-layer`
- All 3 commits confirmed in git log
