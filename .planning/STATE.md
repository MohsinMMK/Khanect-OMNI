---
gsd_state_version: 1.0
milestone: v3.1
milestone_name: Codebase Simplification
status: active
stopped_at: Phase 39 completed
last_updated: "2026-03-30T07:44:45+05:30"
progress:
  total_phases: 6
  completed_phases: 3
  total_plans: 15
  completed_plans: 11
---

# Project State

## Project Reference

See: `.planning/PROJECT.md` (updated 2026-03-30)

**Core value:** Unified, compliant hospital operations across multiple tenants with strict India data residency, ABDM interoperability, fine-grained authorization, and AI-assisted workflows.
**Current focus:** Phase 39 completed. Phase 40 (Mobile Surface Cleanup) is ready for discussion and planning.

## Current Position

Phase: 40 (next)
Plan: Not yet created
Status: Ready for planning
Last activity: 2026-03-30 — Phase 39 completed with full web surface cleanup

**Next:** `/gsd:discuss-phase 40`

## Milestone Breakdown

| Phase | Name | Status |
|-------|------|--------|
| 37 | Dead Code Inventory & Safety Rails | Completed |
| 38 | Shared Packages & Tooling Cleanup | Completed (2026-03-30) |
| 39 | Web Surface Cleanup | Completed (2026-03-30) |
| 40 | Mobile Surface Cleanup | Not started |
| 41 | Backend & Agent Cleanup | Not started |
| 42 | Final Simplification Pass & Closeout | Not started |

## Phase 39 Summary

Phase 39 completed successfully on 2026-03-30:

### What Was Removed
- `apps/web` directory - Legacy Next.js 16.2.0 application (~22,133 files, ~4.2 GB)
- `@khanect/web` package - Removed with apps/web
- 6 blocked commands from package.json: `dev`, `build:web`, `build:web:deploy`, `preflight:web-runtime`, `preflight:web-runtime:deploy`, `verify:runtime`
- 8 legacy scripts:
  - `scripts/run-web-command.mjs`
  - `scripts/lib/load-web-env.mjs`
  - `scripts/preflight-web-runtime.mjs`
  - `scripts/verify-migration.sh`
  - `scripts/verify-migration.ps1`
  - `scripts/check-migrated-stack-validators.mjs`
  - `scripts/build-hostinger.mjs`
  - `scripts/hostinger-entry.js`
- 705 packages pruned from pnpm-lock.yaml

### What Was Preserved
- `apps/web-vite` - Sole supported web surface (TanStack Start)
- `dev:web-vite:vp`, `build:web-vite:vp`, `check:web-vite:vp`, `test:web-vite:vp` commands
- `@khanect/ui`, `@khanect/data-layer`, `@khanect/shared`, `@khanect/api-client` packages
- `apps/mobile-patient`, `apps/mobile-staff` mobile apps

### Requirements Completed
- ✅ WEB-01: Eliminate dead/duplicate web modules while preserving shipped web surface

## Phase 38 Summary

Phase 38 completed successfully on 2026-03-30:

### What Was Removed
- `dev:web` script (exact duplicate of `dev`)
- `@khanect/shared` stale root exports: validators, supabase/client, constants
- `@khanect/data-layer` exports: documents and statistics (contracts, query-options, hooks)
- `@khanect/ui` subpath exports: `./lib/utils` and `./components/*` (normalized to root export)
- 13 files in `apps/web-vite` normalized to use `import { cn } from '@khanect/ui'`

### Requirements Completed
- ✅ SIMP-01: Remove unused shared exports without breaking consumers
- ✅ SIMP-02: Remove stale scripts and duplicate task entrypoints

## Accumulated Context

- `v3.0` is archived, tagged, and no longer owns the live requirements file
- `v3.1` starts with audit-first cleanup rather than direct deletion
- Phase 37 provided a master audit, section inventories, and a verification matrix for later cleanup work
- Phase 38 completed aggressive shared/tooling cleanup with strict per-change verification
- Phase 39 resolved the `apps/web` versus `apps/web-vite` ambiguity and removed all legacy web code
- Mobile cleanup (Phase 40) should target narrow candidates such as mixed icon sets, placeholder screens, and legacy API fallback wiring
- Backend cleanup (Phase 41) must preserve ABDM, LiveKit voice, and other carryover-sensitive runtime paths until replacements are proven
- `v2.17` carryover remains separate so cleanup work does not get blocked on external/manual dependencies

## Next Strict GSD Step

`/gsd:discuss-phase 40`

Phase 40 (Mobile Surface Cleanup) will:
- Remove dead mobile wrappers, screens, and services
- Preserve patient and staff app behavior
- Target mixed icon sets (lucide-react-native), placeholder screens, legacy API fallback wiring
- Follow the same audit-first, verify-always approach as Phases 38-39
