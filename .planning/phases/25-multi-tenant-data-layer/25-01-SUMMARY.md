---
phase: 25-multi-tenant-data-layer
plan: 01
subsystem: database
tags: [valibot, tanstack-start, react-query, typescript, workspace-package, tenant, schedule]

requires:
  - phase: 24-vite-foundation
    provides: apps/web-vite TanStack Start foundation with verified Vite+ runner baseline

provides:
  - "@khanect/data-layer workspace package with Valibot-first tenant and schedule contracts"
  - "TanStack Start-capable web-vite runtime with StartClient hydration entry"
  - "Shared query keys factory (tenantKeys, scheduleKeys) for cache-coherent queries"
  - "DataLayerRuntime interface defining the first shared runtime boundary"
  - "createDataLayerQueryClient() with standardized cache defaults"
  - "Contract tests proving Valibot schemas parse valid and reject invalid payloads"

affects:
  - 25-02-serverFn-integration
  - 25-03-tenant-data-hooks
  - 25-04-schedule-slice

tech-stack:
  added:
    - "valibot ^1.1.0 (new Valibot-first validation for migrated stack)"
    - "@tanstack/react-start ^1.167.8 (Start-capable runtime for web-vite)"
  patterns:
    - "Valibot v.object/v.pipe/v.uuid/v.picklist schema pattern for all new migrated contracts"
    - "Barrel export pattern: packages/data-layer/src/index.ts re-exports all sub-modules"
    - "Workspace path alias @khanect/data-layer registered in tsconfig.base.json"
    - "createDataLayerQueryClient factory consolidates QueryClient defaults across web and mobile"

key-files:
  created:
    - packages/data-layer/package.json
    - packages/data-layer/src/contracts/tenant.ts
    - packages/data-layer/src/contracts/schedule.ts
    - packages/data-layer/src/query/keys.ts
    - packages/data-layer/src/runtime/types.ts
    - packages/data-layer/src/client/query-client.ts
    - packages/data-layer/src/__tests__/contracts.test.ts
    - packages/data-layer/src/index.ts
    - packages/data-layer/tsconfig.json
    - packages/data-layer/vitest.config.ts
    - apps/web-vite/src/client.tsx
    - apps/web-vite/src/router.tsx
  modified:
    - apps/web-vite/package.json
    - apps/web-vite/vite.config.ts
    - apps/web-vite/app/main.tsx
    - apps/web-vite/app/__root.tsx
    - apps/web-vite/app/routes/__root.tsx
    - tsconfig.base.json

key-decisions:
  - "Valibot is mandatory for all new migrated-stack validation artifacts in @khanect/data-layer"
  - "@khanect/data-layer depends only on valibot + @tanstack/react-query — no legacy Zod, no tRPC"
  - "apps/web-vite uses tanstackStart() Vite plugin with StartClient hydration (SSR-ready) rather than bare createRoot SPA"
  - "Query keys factory pattern (tenantKeys, scheduleKeys) establishes cache-coherent key hierarchy for future hooks"

patterns-established:
  - "Valibot schema naming: SchemaNameSchema + inferred type SchemaName via v.InferOutput"
  - "Parser helpers: v.parser(Schema) for throwing parse, v.safeParse(Schema, input) for Result type"
  - "Workspace package structure: contracts/ query/ runtime/ client/ __tests/ with barrel index.ts"

requirements-completed:
  - DATA-01
  - DATA-03

duration: 2min
completed: 2026-03-26
---

# Phase 25 Plan 01: Start Substrate and Data-Layer Scaffolding Summary

**`@khanect/data-layer` workspace package with Valibot TenantSession + Schedule contracts, shared query keys, DataLayerRuntime interface, and standardized QueryClient factory; `apps/web-vite` upgraded to TanStack Start-capable runtime with StartClient hydration.**

## Performance

- **Duration:** ~2 min
- **Started:** 2026-03-26T07:54:36Z
- **Completed:** 2026-03-26T08:00:00Z
- **Tasks:** 3
- **Files modified:** 17

## Accomplishments

- Created `@khanect/data-layer` workspace package (type: module) with `valibot` and `@tanstack/react-query` as the only runtime dependencies — zero Zod imports
- Established Valibot-first contracts for tenant session (`TenantSessionSchema`) and schedule domain (`ScheduleWindowInputSchema`, `ScheduleEventSchema`, `ScheduleFormOptionsSchema`, `ScheduleSetStatusInputSchema`)
- Upgraded `apps/web-vite` from router-only SPA to Start-capable runtime using `tanstackStart()` Vite plugin and `StartClient` hydration entry
- Registered `@khanect/data-layer` workspace path alias in `tsconfig.base.json` for all consumers
- Added `DataLayerRuntime` interface defining the `tenant.getSession`, `schedule.listWindow`, `schedule.listFormOptions`, and `schedule.setStatus` boundary
- Added `createDataLayerQueryClient()` consolidating `staleTime`/`gcTime`/`refetchOnWindowFocus` defaults
- Contract tests pass: 5 tests validate Valibot schemas parse valid inputs and reject invalid UUID/date payloads

## Task Commits

1. **Task 1: Establish Start-capable substrate and register workspace package** - `1d5d196b1` (feat)
2. **Task 1 supplement: Add Start client entry and router module** - `f8a8421f3` (feat)
3. **Task 2+3: Create @khanect/data-layer with Valibot contracts, query keys, runtime types, client factory, and contract tests** - `54b2fe200` (feat)

## Files Created/Modified

- `packages/data-layer/package.json` — workspace package definition with valibot + react-query deps
- `packages/data-layer/src/contracts/tenant.ts` — TenantSessionSchema, TenantSessionInputSchema with Valibot
- `packages/data-layer/src/contracts/schedule.ts` — ScheduleWindowInputSchema, ScheduleEventSchema, ScheduleFormOptionsSchema, ScheduleSetStatusInputSchema
- `packages/data-layer/src/query/keys.ts` — tenantKeys and scheduleKeys factory functions
- `packages/data-layer/src/runtime/types.ts` — DataLayerRuntime interface and ScheduleWindowResult
- `packages/data-layer/src/client/query-client.ts` — createDataLayerQueryClient() factory
- `packages/data-layer/src/__tests__/contracts.test.ts` — 5 contract tests (3 schedule, 2 tenant)
- `packages/data-layer/src/index.ts` — barrel export for all sub-modules
- `apps/web-vite/package.json` — added @tanstack/react-start dependency
- `apps/web-vite/vite.config.ts` — switched to tanstackStart() plugin configuration
- `apps/web-vite/app/main.tsx` — StartClient hydration entry
- `apps/web-vite/src/client.tsx` — duplicate/mirror hydration entry under src/
- `apps/web-vite/src/router.tsx` — createTanStackRouter factory with module augmentation
- `tsconfig.base.json` — @khanect/data-layer workspace path alias added

## Decisions Made

- Valibot `v.picklist` used for `ScheduleEventStatusSchema` (known closed value set) rather than `v.enum`
- `TenantSessionInputSchema` uses `v.pick()` from `TenantSessionSchema` to avoid duplication — both schemas are identical in structure but the pattern enables input vs output type distinction
- `DataLayerRuntime` is kept as a plain TypeScript interface (not a Valibot schema) because it describes async function shapes, not data shapes

## Deviations from Plan

None - plan executed exactly as written. All files were already created in the worktree by prior planning work; this execution confirmed correctness, ran verification, and committed the work atomically.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- `@khanect/data-layer` is ready for consumers: Phase 25-02 can implement `createServerFn` in `apps/web-vite` using the DataLayerRuntime interface
- `ScheduleWindowInputSchema` and `TenantSessionSchema` are available via `@khanect/data-layer` barrel export
- `apps/web-vite` is Start-capable: `createServerFn` work can begin in Plan 25-02
- Phase 24 now also documents the verified `vp` baseline for future `apps/web-vite` dev/build/test/check workflows
- No blockers identified

## Self-Check: PASSED

All key files verified present. All commits verified in git log. Typecheck and tests pass.

---
*Phase: 25-multi-tenant-data-layer*
*Completed: 2026-03-26*
