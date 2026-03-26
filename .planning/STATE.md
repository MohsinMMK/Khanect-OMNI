---
gsd_state_version: 1.0
milestone: v3.0
milestone_name: TanStack Start Migration + Mobile v2
current_phase: 25
current_phase_name: multi-tenant-data-layer
current_plan: Not started
status: verifying
stopped_at: Completed 25-multi-tenant-data-layer/25-04-PLAN.md
last_updated: "2026-03-26T09:08:24.671Z"
last_activity: 2026-03-26
progress:
  total_phases: 6
  completed_phases: 3
  total_plans: 12
  completed_plans: 12
  percent: 7
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-26)

**Core value:** Unified, compliant hospital operations across multiple tenants with strict India data residency, ABDM interoperability, fine-grained authorization, and AI-assisted workflows.
**Current focus:** Phase 25 — multi-tenant-data-layer

## Current Position

Phase: 25 (multi-tenant-data-layer) — EXECUTING
Plan: 4 of 4
Current Phase: 25
Current Phase Name: multi-tenant-data-layer
Current Plan: Not started
Total Phases: 14
Total Plans in Phase: 4
Status: Phase complete — ready for verification
Last activity: 2026-03-26
Progress: [#-------------] 7%

## Performance Metrics

**Velocity:**

- Total plans completed: 0
- Average duration: n/a
- Total execution time: n/a

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 24 | 0 | n/a | n/a |

**Recent Trend:**

- Last 5 plans: none recorded for v3.0 yet
- Trend: Baseline

| Phase 25-multi-tenant-data-layer P01 | 2min | 3 tasks | 17 files |
| Phase 25 P02 | 11min | 3 tasks | 15 files |
| Phase 25-multi-tenant-data-layer P03 | 15 | 3 tasks | 18 files |
| Phase 25 P04 | 6min | 3 tasks | 5 files |

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md.
Recent decisions affecting current work:

- v3.0: TanStack Start + Vite+ is the target web stack.
- v3.0: Shared tenant-safe data access will live in `@khanect/data-layer`.
- Phase 25 will prove the data layer with tenant session + schedule as the first vertical slice.
- Phase 25 will keep `createServerFn` web-specific in `apps/web-vite` and keep shared hooks/contracts in `packages/data-layer`.
- Phase 25 will treat Valibot as mandatory for new migrated-stack code without rewriting all legacy Zod contracts in the same phase.
- [Phase 25]: Valibot is mandatory for all new migrated-stack validation artifacts in @khanect/data-layer; zero Zod imports allowed
- [Phase 25]: @khanect/data-layer depends only on valibot + react-query; DataLayerRuntime interface establishes the shared tenant+schedule boundary
- [Phase 25]: Separate vitest.config.ts from vite.config.ts to avoid tanstackStart router plugin conflict in tests
- [Phase 25]: inputValidator() (not validator()) is the correct TanStack Start v1.167 server function chain method
- [Phase 25]: Tenant context in middleware cast via 'unknown as' for pragmatic type safety without complex generics threading
- [Phase 25-multi-tenant-data-layer]: Use queryOptions() helper from TanStack Query v5 for staleTime support; cast to UndefinedInitialDataOptions for typed hook returns
- [Phase 25-multi-tenant-data-layer]: Runtime adapter pattern: createWebRuntime/createMobilePatientRuntime/createMobileStaffRuntime bridge DataLayerRuntime interface to surface-specific transport
- [Phase 25]: Session bootstrapper (tenant.ts) exempted from tenantFunctionMiddleware check via supabase.auth.getUser heuristic
- [Phase 25]: Anti-regression guardrail script (verify:data-layer) added to root package.json as the canonical Phase 25 integrity check

### Pending Todos

- Carryover remains in ROADMAP: Nurse Clinical Tools and OpenFGA Enforce Cutover.

### Blockers/Concerns

- Prior-milestone verification and carryover work is still unresolved.
- `apps/web-vite` is still a router-only scaffold today; Plan 25-01 explicitly closes the Start-runtime gap before `createServerFn` work begins.

## Session Continuity

Last session: 2026-03-26T09:03:46.163Z
Stopped At: Completed 25-multi-tenant-data-layer/25-04-PLAN.md
Resume file: None
