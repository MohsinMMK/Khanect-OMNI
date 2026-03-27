---
phase: 24-vite-plus-foundation
plan: "01"
subsystem: tooling
tags: [vite-plus, tanstack-start, vite, web-vite, migration]
requires: []
provides:
  - verified workspace-level Vite+ CLI baseline
  - `apps/web-vite` `vp`-backed dev/build/preview/test/check scripts
  - root wrapper scripts for the migrated web surface
  - compatibility fixes for Vite+ test/runtime contexts
affects: [ROADMAP, REQUIREMENTS, PROJECT, STATE, MILESTONES]
tech-stack:
  added:
    - "vite-plus ^0.1.14"
  patterns:
    - "Vite+ as the runner baseline around existing TanStack Start config"
    - "Source-scoped `vp check --no-fmt` baseline to avoid build-output formatting noise during migration"
    - "Request-scoped Supabase helpers fall back cleanly outside TanStack Start request context"
key-files:
  created:
    - .planning/phases/24-vite-plus-foundation/24-01-PLAN.md
    - .planning/phases/24-vite-plus-foundation/24-01-SUMMARY.md
    - .planning/phases/24-vite-plus-foundation/24-VERIFICATION.md
  modified:
    - package.json
    - pnpm-lock.yaml
    - apps/web-vite/package.json
    - apps/web-vite/vite.config.ts
    - apps/web-vite/app/lib/supabase/request.server.ts
    - apps/web-vite/app/lib/server-fns/tenant.test.ts
    - .planning/ROADMAP.md
    - .planning/REQUIREMENTS.md
    - .planning/PROJECT.md
    - .planning/STATE.md
    - .planning/MILESTONES.md
    - .planning/phases/25-multi-tenant-data-layer/25-01-SUMMARY.md
    - .planning/phases/26-file-based-routing/26-08-SUMMARY.md
    - .planning/phases/26-file-based-routing/26-VERIFICATION.md
key-decisions:
  - "Vite+ is the runner baseline for `apps/web-vite`; TanStack Start remains the routing/runtime layer."
  - "`vp check` is scoped to source/config files and skips formatting for now; repo-wide oxfmt adoption is a separate migration concern."
  - "Server-only request helpers must degrade cleanly in test/CLI contexts where no TanStack Start request event exists."
requirements-completed:
  - MIGRATE-01
  - MIGRATE-02
  - MIGRATE-03
duration: 45 min
completed: 2026-03-27
---

# Phase 24 Plan 01: Vite+ Foundation Summary

**The missing Vite+ foundation was made real: `vite-plus` is installed at the workspace root, `apps/web-vite` now runs through `vp`, and the baseline is verified with build, test, and check commands.**

## Accomplishments

- Installed `vite-plus` at the workspace root and verified `pnpm exec vp --version`.
- Switched `apps/web-vite` scripts to `vp dev`, `vp build`, `vp preview`, `vp test`, and `vp check`.
- Added root wrapper scripts for `build:web-vite:vp`, `test:web-vite:vp`, and `check:web-vite:vp`.
- Updated `apps/web-vite/vite.config.ts` to load through `vite-plus` while preserving the existing TanStack Start plugin and `app/routes` router config.
- Fixed Vite+ compatibility in server-only test/runtime contexts:
  - `request.server.ts` now falls back gracefully when no TanStack Start request event exists
  - `tenant.test.ts` now matches the current `supabase.auth.getUser()` contract
- Backfilled the missing Phase 24 markdown artifacts and realigned the milestone docs to the verified toolchain baseline.

## Verification Evidence

- `pnpm exec vp --version` — PASS (`vp v0.1.14`, bundled `vite v8.0.2`)
- `pnpm --filter @khanect/web-vite run build` — PASS
- `pnpm --filter @khanect/web-vite run test:run` — PASS (8 files, 32 tests)
- `pnpm --filter @khanect/web-vite run check` — PASS
- `pnpm run build:web-vite:vp` — PASS
- `pnpm run test:web-vite:vp` — PASS
- `pnpm run check:web-vite:vp` — PASS

## Important Notes

- TanStack Start remains the app/runtime framework. This work changes the runner/tooling baseline, not the routing architecture.
- Vite+ currently emits non-blocking deprecation warnings from the React plugin about `esbuild` / `optimizeDeps.esbuildOptions`. Those warnings are tracked as follow-up technical debt, not a blocker for the foundation phase.
- `vp check` is intentionally scoped to source/config files and uses `--no-fmt`. Repo-wide formatting migration to oxfmt is not bundled into this foundation reset.

## Next Phase Readiness

- The v3.0 milestone now has an honest, verified Phase 24 foundation.
- Phase 25 and Phase 26 remain valid on top of that foundation.
- The next GSD step is Phase 27: OpenFGA Integration.
