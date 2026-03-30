---
gsd_state_version: 1.0
milestone: v3.1
milestone_name: Codebase Simplification
status: active
stopped_at: Phase 38 completed, ready for Phase 39
last_updated: "2026-03-30T07:44:45+05:30"
progress:
  total_phases: 6
  completed_phases: 2
  total_plans: 11
  completed_plans: 7
---

# Project State

## Project Reference

See: `.planning/PROJECT.md` (updated 2026-03-30)

**Core value:** Unified, compliant hospital operations across multiple tenants with strict India data residency, ABDM interoperability, fine-grained authorization, and AI-assisted workflows.
**Current focus:** Phase 39 (Web Surface Cleanup) is ready for discussion and planning.

## Current Position

Phase: 39 (ready for discussion)
Plan: Not yet created
Status: Ready for planning
Last activity: 2026-03-30 — Phase 38 completed; shared packages and tooling cleanup finished

**Next:** `/gsd:discuss-phase 39`

## Milestone Breakdown

| Phase | Name | Status |
|-------|------|--------|
| 37 | Dead Code Inventory & Safety Rails | Completed |
| 38 | Shared Packages & Tooling Cleanup | Completed (2026-03-30) |
| 39 | Web Surface Cleanup | Ready for discussion |
| 40 | Mobile Surface Cleanup | Not started |
| 41 | Backend & Agent Cleanup | Not started |
| 42 | Final Simplification Pass & Closeout | Not started |

## Phase 38 Summary

Phase 38 completed successfully on 2026-03-30:

### What Was Removed
- `dev:web` script (exact duplicate of `dev`)
- `@khanect/shared` stale root exports: validators, supabase/client, constants
- `@khanect/data-layer` exports: documents and statistics (contracts, query-options, hooks)
- `@khanect/ui` subpath exports: `./lib/utils` and `./components/*` (normalized to root export)
- 13 files in `apps/web-vite` normalized to use `import { cn } from '@khanect/ui'`

### What Was Preserved
- `build:web`, `build:web:deploy`, `preflight:web-runtime`, `preflight:web-runtime:deploy` — blocked for Phase 39
- `@khanect/api-client/schemas` — preserved for legacy apps/web compatibility
- `@khanect/shared` active root exports: types, navigation, mobile-ui
- `@khanect/ui` root export contract

### Requirements Completed
- ✅ SIMP-01: Remove unused shared exports without breaking consumers
- ✅ SIMP-02: Remove stale scripts and duplicate task entrypoints

## Accumulated Context

- `v3.0` is archived, tagged, and no longer owns the live requirements file
- `v3.1` starts with audit-first cleanup rather than direct deletion
- Phase 37 provided a master audit, section inventories, and a verification matrix for later cleanup work
- Phase 38 completed aggressive shared/tooling cleanup with strict per-change verification
- Phase 38 treated `SIMP-02` as completion of non-ambiguous shared/tooling duplicate cleanup
- Blocked root web compat paths (`build:web`, etc.) remain explicit blockers for Phase 39
- Web cleanup is now unblocked for Phase 39 to resolve the `apps/web` versus `apps/web-vite` ambiguity pair
- Mobile cleanup should target narrow candidates such as mixed icon sets, placeholder screens, and legacy API fallback wiring
- Backend cleanup must preserve ABDM, LiveKit voice, and other carryover-sensitive runtime paths until replacements are proven
- `v2.17` carryover remains separate so cleanup work does not get blocked on external/manual dependencies
- Unrelated local modification remains in `AGENTS.md` and must stay untouched

## Next Strict GSD Step

`/gsd:discuss-phase 39`

Phase 39 (Web Surface Cleanup) will:
- Address the `apps/web` versus `apps/web-vite` ambiguity
- Remove dead legacy web code and migration leftovers
- Preserve the shipped TanStack Start web surface (`apps/web-vite`)
- Handle blocked root commands (`build:web`, etc.)
