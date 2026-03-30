# Phase 39 Discussion Log

**Phase:** 39 — Web Surface Cleanup  
**Mode:** AUTO (auto-select all decisions)  
**Date:** 2026-03-30  

## Context Sources Loaded

- ✅ `.planning/PROJECT.md` — v3.1 milestone context
- ✅ `.planning/REQUIREMENTS.md` — WEB-01 requirement
- ✅ `.planning/STATE.md` — Phase 38 completion status
- ✅ `.planning/phases/38-shared-packages-tooling-cleanup/38-SUMMARY.md` — Handoff with blocked commands
- ✅ `.planning/codebase/cleanup/MASTER-AUDIT.md` — Master cleanup audit
- ✅ `.planning/codebase/cleanup/sections/web.md` — Web surface inventory

## Codebase Scouting Summary

### apps/web (Legacy Next.js)
- Next.js 16.2.0 with webpack build
- tRPC routers, React Hook Form, Sentry integration
- Root wrapper scripts route through `scripts/run-web-command.mjs`
- Still has active code but superseded by web-vite

### apps/web-vite (Shipped TanStack Start)
- TanStack Start with Vite+ configuration
- File-based routing in `app/routes/`
- Dedicated supported commands: `dev:web-vite:vp`, `build:web-vite:vp`, etc.
- Full test and typecheck infrastructure

### Blocked Root Commands (package.json)
- `dev` → routes through `run-web-command.mjs` (blocked on web ambiguity)
- `build:web` → routes through `run-web-command.mjs build`
- `build:web:deploy` → preflight + build wrapper
- `preflight:web-runtime` → validates Next.js env vars
- `preflight:web-runtime:deploy` → deploy-time validation
- `verify:runtime` → alias of preflight

### Legacy Scripts to Clean
- `scripts/run-web-command.mjs` — wrapper for apps/web
- `scripts/lib/load-web-env.mjs` — resolves apps/web path
- `scripts/preflight-web-runtime.mjs` — Next.js env validation
- `scripts/verify-migration.sh` — Phase 33 historical script
- `scripts/verify-migration.ps1` — Phase 33 historical script
- `scripts/build-hostinger.mjs` — Hostinger build for apps/web
- `scripts/hostinger-entry.js` — Hostinger entry for apps/web

## Decisions (Auto-Selected)

### D-01: Resolve apps/web vs apps/web-vite Ambiguity

**Auto-Selection:** REMOVE `apps/web`

**Reasoning:**
- v3.0 milestone explicitly archived apps/web in favor of apps/web-vite
- PROJECT.md states: "TanStack Start + Vite+ is now the shipped migrated web surface"
- No operational dependency on apps/web — all supported commands target web-vite
- apps/web is only "alive" through wrapper scripts, not through active use

**Confidence:** HIGH — Clear milestone decision and explicit documentation

### D-02: Remove Blocked Root Commands

**Auto-Selection:** REMOVE all blocked web commands

| Command | Action | Confidence |
|---------|--------|------------|
| `build:web` | Remove | HIGH |
| `build:web:deploy` | Remove | HIGH |
| `preflight:web-runtime` | Remove | HIGH |
| `preflight:web-runtime:deploy` | Remove | HIGH |
| `verify:runtime` | Remove | HIGH |

**Reasoning:**
- These commands are explicitly blocked pending Phase 39 resolution
- They target legacy Next.js-specific infrastructure (NEXT_PUBLIC_* env vars)
- Supported alternatives exist: `build:web-vite:vp` family

### D-03: Clean Up Legacy Scripts

**Auto-Selection:** REMOVE all legacy web support scripts

| Script | Action | Confidence |
|--------|--------|------------|
| `scripts/run-web-command.mjs` | Remove | HIGH |
| `scripts/lib/load-web-env.mjs` | Remove | HIGH |
| `scripts/preflight-web-runtime.mjs` | Remove | HIGH |
| `scripts/verify-migration.sh` | Remove | HIGH |
| `scripts/verify-migration.ps1` | Remove | HIGH |
| `scripts/build-hostinger.mjs` | Review then Remove | MEDIUM |
| `scripts/hostinger-entry.js` | Review then Remove | MEDIUM |

**Reasoning:**
- These scripts form a closed ecosystem supporting only the legacy path
- Migration verification scripts served their purpose in Phase 33
- Hostinger scripts need confirmation but likely safe to remove if deployment switched

### D-04: Preserve web-vite Functionality

**Auto-Selection:** PRESERVE all apps/web-vite functionality

**Preserved:**
- All routes, components, lib modules
- All supported commands: `dev:web-vite:vp`, `build:web-vite:vp`, `check:web-vite:vp`, `test:web-vite:vp`
- All shared package integrations
- All test infrastructure

**Reasoning:**
- This is the shipped and operationally relevant web surface
- Requirement WEB-01 explicitly requires preserving shipped web behavior
- All verification must pass before Phase 39 is complete

## AUTO Mode Rationale

This phase runs in **AUTO mode** because:

1. **Clear scope boundary:** Phase 37 (audit) and Phase 38 (shared/tooling) have already established the context
2. **Explicit milestone decision:** v3.0 already decided TanStack Start replaces Next.js
3. **Blocked commands documented:** Phase 38 SUMMARY.md explicitly lists what needs resolution
4. **No product ambiguity:** This is cleanup of superseded infrastructure, not product direction
5. **Safety rails in place:** Verification checklist ensures shipped surface is preserved

## Next Step

Ready for planning. Create implementation plan with verification steps.

`/gsd:plan-phase 39`
