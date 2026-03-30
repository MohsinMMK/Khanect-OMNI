---
phase: 38-shared-packages-tooling-cleanup
plan: 01
type: summary
wave: 1
---

# Phase 38-01 Summary: Root Tooling Duplicate Cleanup

## Removed surfaces

- `dev:web` - exact duplicate of `dev` (both ran `node scripts/run-web-command.mjs dev`)

## Retained blocked surfaces

- `build:web` - still routes through `apps/web` via `run-web-command/load-web-env` (blocked root compat command, Phase 39 blocker)
- `build:web:deploy` - preflight + build wrapper (blocked root compat command)
- `preflight:web-runtime` - runtime verification (blocked root compat command)
- `preflight:web-runtime:deploy` - deploy-time verification (blocked root compat command)

## Retained explicit migrated-web family

Supported explicit commands for the migrated web-vite stack:

- `dev:web-vite:vp` - development server for apps/web-vite
- `build:web-vite:vp` - typecheck + build for apps/web-vite
- `check:web-vite:vp` - typecheck only for apps/web-vite
- `test:web-vite:vp` - test runner for apps/web-vite

## Verification run

```bash
node -e "const s=require('./package.json').scripts; if ('dev:web' in s) process.exit(1); if (s['build:web'] !== 'node scripts/run-web-command.mjs build') process.exit(2); if (!s['dev:web-vite:vp']) process.exit(3); if (!s['check:web-vite:vp']) process.exit(4);"
# Exit code: 0
```

- ✅ `dev:web` removed from package.json
- ✅ `build:web` retained with original target
- ✅ `dev:web-vite:vp` retained
- ✅ `check:web-vite:vp` retained

## Key decision

SIMP-02 completed in Phase 38 by removing non-ambiguous duplicate workflows; blocked root compat commands remain explicit blockers for Phase 39 rather than supported duplicate paths.

## Deferred to Phase 39

Phase 38 did not resolve the `apps/web` versus `apps/web-vite` ambiguity. The blocked root web compatibility commands (`build:web`, `build:web:deploy`, `preflight:web-runtime`, etc.) remain as explicit blockers pending Phase 39 resolution of the web runtime path.

## Files modified

- `package.json` - removed `dev:web` script
- `.planning/phases/38-shared-packages-tooling-cleanup/38-01-SUMMARY.md` - this file
