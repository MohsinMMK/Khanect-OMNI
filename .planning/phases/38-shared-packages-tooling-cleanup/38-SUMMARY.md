---
phase: 38
slug: shared-packages-tooling-cleanup
status: completed
completed_date: 2026-03-30
---

# Phase 38 Summary: Shared Packages & Tooling Cleanup

## What Shipped in Phase 38

Phase 38 completed the cleanup of shared packages and workspace tooling to remove dead code, duplicate entrypoints, and stale exports while preserving supported runtime paths.

### Completed Plans

| Plan | Description | Status |
|------|-------------|--------|
| 38-01 | Root tooling duplicate cleanup | ✅ Complete |
| 38-02 | Protected shared package surface cleanup | ✅ Complete |
| 38-03 | @khanect/ui consumer normalization | ✅ Complete |
| 38-04 | Closeout, audit alignment, and handoff | ✅ Complete |

## Removed Surfaces

### Root Tooling (Plan 38-01)

| Surface | Reason | Verification |
|---------|--------|--------------|
| `dev:web` script | Exact duplicate of `dev` (both ran `node scripts/run-web-command.mjs dev`) | `node -e "const s=require('./package.json').scripts; if ('dev:web' in s) process.exit(1)"` |

### @khanect/shared Package (Plan 38-02)

Removed root-level exports with no grep-confirmed consumers:

| Export | Reason |
|--------|--------|
| `export * from './validators/index.js'` | No root-level imports found in apps/packages |
| `export * from './supabase/client.js'` | No root-level imports found (consumers use subpath `@khanect/shared/supabase`) |
| `export * from './constants/index.js'` | No root-level imports found in apps/packages |

Preserved root exports (active consumers):
- `export * from './types/index.js'` - Active consumers: Database types in mobile apps, Appointment/AppointmentStatus/Patient types in apps/web
- `export * from './navigation/index.js'` - Active consumers: mobile-staff and mobile-patient apps
- `export * from './mobile-ui/index.js'` - Active consumers: mobile-staff and mobile-patient apps

### @khanect/data-layer Package (Plan 38-02)

Removed exports:
- `export * from './contracts/documents.js'`
- `export * from './contracts/statistics.js'`
- `export * from './documents/query-options.js'`
- `export * from './documents/hooks.js'`
- `export * from './statistics/query-options.js'`
- `export * from './statistics/hooks.js'`

`documents/statistics -> removed because apps/web-vite had no @khanect/data-layer consumer imports`

### @khanect/ui Package (Plan 38-03)

Normalized 13 files in `apps/web-vite` to use `import { cn } from '@khanect/ui'` instead of `@khanect/ui/lib/utils`.

Removed package.json exports:
- `./lib/utils` export - `removed because repo-wide rg returned 0 matches`
- `./components/*` export - `removed because repo-wide rg returned 0 matches`

Root `"."` export preserved as the sole supported contract.

## Preserved Blockers

### Blocked Root Web Compatibility Commands

These commands remain blocked pending Phase 39 resolution of the `apps/web` versus `apps/web-vite` ambiguity:

| Command | Status | Blocker |
|---------|--------|---------|
| `build:web` | ⛔ Blocked | Routes through `apps/web` via `run-web-command/load-web-env` |
| `build:web:deploy` | ⛔ Blocked | Preflight + build wrapper targeting legacy path |
| `preflight:web-runtime` | ⛔ Blocked | Runtime verification for legacy path |
| `preflight:web-runtime:deploy` | ⛔ Blocked | Deploy-time verification for legacy path |

### Preserved Compatibility

`Phase 38 preserved @khanect/api-client compatibility because legacy apps/web still imports @khanect/api-client/schemas.`

Evidence:
- `apps/web/src/server/trpc/routers/compliance.ts` imports from `@khanect/api-client/schemas`
- `apps/web/src/lib/compliance/service.ts` imports types from `@khanect/api-client/schemas`
- `apps/web/src/features/provider/components/ProviderComplianceCopilotSidebar.tsx` imports from `@khanect/api-client/schemas`

### Retained Explicit Migrated-Web Family

Supported explicit commands for the migrated web-vite stack:
- `dev:web-vite:vp` - development server for apps/web-vite
- `build:web-vite:vp` - typecheck + build for apps/web-vite
- `check:web-vite:vp` - typecheck only for apps/web-vite
- `test:web-vite:vp` - test runner for apps/web-vite

## Verification Run

All verification commands passed:

```bash
✅ node scripts/audit-cleanup-candidates.mjs --json
✅ pnpm --filter @khanect/shared run typecheck
✅ pnpm --filter @khanect/data-layer run typecheck
✅ pnpm --filter @khanect/api-client run typecheck
✅ pnpm --filter @khanect/web-vite run check
✅ pnpm --filter @khanect/mobile-patient run typecheck
✅ pnpm --filter @khanect/mobile-staff run typecheck
```

Import verification:
- ✅ No remaining `@khanect/ui/lib/utils` imports in `apps/web-vite/app`
- ✅ Repo-wide grep for `@khanect/ui/lib/utils` returned 0 matches
- ✅ Repo-wide grep for `@khanect/ui/components/` returned 0 matches
- ✅ `dev:web` removed from package.json
- ✅ `build:web` retained with original target

## Requirements Completed

| Requirement | Description | Status |
|-------------|-------------|--------|
| SIMP-01 | Remove unused shared exports without breaking consumers | ✅ Completed |
| SIMP-02 | Remove stale scripts and duplicate task entrypoints | ✅ Completed |

`SIMP-02 completed in Phase 38 by removing non-ambiguous duplicate workflows; blocked root compat commands remain explicit blockers for Phase 39 rather than supported duplicate paths.`

## Deferred to Phase 39

`apps/web versus apps/web-vite ambiguity remains deferred to Phase 39`

The blocked root web compatibility commands (`build:web`, `build:web:deploy`, `preflight:web-runtime`, etc.) remain as explicit blockers pending Phase 39 resolution of the web runtime path.

## Files Modified

- `package.json` - removed `dev:web` script
- `packages/shared/src/index.ts` - trimmed stale root exports
- `packages/data-layer/src/index.ts` - removed documents/statistics exports
- `packages/ui/package.json` - removed `./lib/utils` and `./components/*` exports
- `apps/web-vite/app/components/ai/*` - normalized imports (3 files)
- `apps/web-vite/app/components/shell/*` - normalized imports (10 files)

## Next Strict GSD Step

`/gsd:discuss-phase 39`

Phase 38 is complete. Phase 39 (Web Surface Cleanup) will address the `apps/web` versus `apps/web-vite` ambiguity and remove dead legacy web code.
