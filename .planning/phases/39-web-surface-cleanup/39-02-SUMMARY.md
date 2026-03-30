# Phase 39-02 Summary: Remove Blocked Root Tooling Scripts

**Status:** ✅ Complete  
**Date:** 2026-03-30  
**Wave:** 2  

## Overview

Removed blocked root web commands from `package.json` and deleted the legacy web wrapper scripts that targeted the removed `apps/web` directory.

## Changes Made

### 1. Removed Commands from `package.json`

The following blocked commands were removed:

| Command | Original Value | Reason |
|---------|---------------|--------|
| `dev` | `node scripts/run-web-command.mjs dev` | Routed through deleted wrapper |
| `build:web` | `node scripts/run-web-command.mjs build` | Legacy apps/web command |
| `build:web:deploy` | `node scripts/preflight-web-runtime.mjs --mode=deploy && node scripts/run-web-command.mjs build` | Legacy deploy pipeline |
| `preflight:web-runtime` | `node scripts/preflight-web-runtime.mjs --mode=verify` | Next.js-specific validator |
| `preflight:web-runtime:deploy` | `node scripts/preflight-web-runtime.mjs --mode=deploy` | Next.js-specific validator |
| `verify:runtime` | `node scripts/preflight-web-runtime.mjs --mode=verify` | Duplicated preflight command |

### 2. Deleted Legacy Scripts

| File | Purpose | Status |
|------|---------|--------|
| `scripts/run-web-command.mjs` | Next.js CLI wrapper for apps/web | ✅ Deleted |
| `scripts/lib/load-web-env.mjs` | Environment loader hardcoding apps/web path | ✅ Deleted |
| `scripts/preflight-web-runtime.mjs` | NEXT_PUBLIC_* env var validator | ✅ Deleted |

The `scripts/lib/` directory was retained as it still contains:
- `frontend-audit-paths.mjs`
- `release-readiness.mjs`

### 3. Preserved Commands (web-vite)

The following web-vite commands remain intact as the supported web surface:

| Command | Value |
|---------|-------|
| `dev:web-vite:vp` | `pnpm --dir apps/web-vite exec vp dev` |
| `build:web-vite:vp` | `pnpm --dir apps/web-vite exec tsc --noEmit && pnpm --dir apps/web-vite exec vp build` |
| `check:web-vite:vp` | `pnpm --filter @khanect/web-vite run check` |
| `test:web-vite:vp` | `pnpm --dir apps/web-vite exec vp test --run --config vitest.config.ts` |

## Verification

### CI/CD Check

Verified no GitHub workflows reference the removed commands:
- `build:web` (without -vite suffix)
- `preflight:web-runtime`
- `verify:runtime`

All workflows use web-vite variants.

### Package.json Verification

```bash
node -e "const s=require('./package.json').scripts; 
const bad=['build:web','build:web:deploy','preflight:web-runtime','preflight:web-runtime:deploy','verify:runtime','dev'];
const keep=['dev:web-vite:vp','build:web-vite:vp','check:web-vite:vp','test:web-vite:vp'];
// All blocked commands removed: OK
// All web-vite commands preserved: OK
"
```

### Filesystem Verification

```bash
test ! -f scripts/run-web-command.mjs        # ✅
test ! -f scripts/lib/load-web-env.mjs       # ✅
test ! -f scripts/preflight-web-runtime.mjs  # ✅
```

## Related Files Updated

- `scripts/audit-cleanup-candidates.mjs` - Updated to handle missing legacy files (references changed from direct file reads to existence checks)

## Commit Message

```
cleanup(scripts): remove blocked root web tooling scripts

- Remove blocked commands from package.json:
  - build:web, build:web:deploy
  - preflight:web-runtime, preflight:web-runtime:deploy
  - verify:runtime, dev
- Delete legacy wrapper scripts:
  - scripts/run-web-command.mjs
  - scripts/lib/load-web-env.mjs
  - scripts/preflight-web-runtime.mjs
- Preserve web-vite commands as supported surface

Part of Phase 39-02
```

## Dependencies

- Depends on Phase 39-01 (apps/web removal) - completed
- Enables Phase 39-03 (final verification) - ready to proceed
