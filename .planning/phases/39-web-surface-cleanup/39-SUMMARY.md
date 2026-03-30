---
phase: 39
slug: web-surface-cleanup
status: completed
completed_date: 2026-03-30
waves: 4
---

# Phase 39 Summary: Web Surface Cleanup

**Completed:** 2026-03-30  
**Milestone:** v3.1 Codebase Simplification  
**Requirement:** WEB-01

---

## Overview

Phase 39 successfully eliminated dead legacy web code and migration leftovers while preserving `apps/web-vite` as the sole supported web surface. This phase resolved the `apps/web` versus `apps/web-vite` ambiguity that was deferred from Phase 38.

### What Shipped

| Wave | Focus | Key Deliverable |
|------|-------|-----------------|
| 39-01 | Remove legacy apps/web | Deleted entire Next.js 16.2.0 application (~22,133 files, ~4.2 GB) |
| 39-02 | Clean blocked root scripts | Removed 6 blocked commands and 3 legacy wrapper scripts |
| 39-03 | Remove migration leftovers | Deleted 5 obsolete migration and Hostinger scripts |
| 39-04 | Closeout and audit | Created phase summary, updated all audit documents |

---

## Removed Surfaces

| Surface | Reason | Wave |
|---------|--------|------|
| `apps/web` | Legacy Next.js superseded by web-vite | 39-01 |
| `@khanect/web` package | Removed with apps/web | 39-01 |
| `build:web` command | Targeted removed apps/web | 39-02 |
| `build:web:deploy` command | Targeted removed apps/web | 39-02 |
| `preflight:web-runtime` command | Validated Next.js env vars | 39-02 |
| `preflight:web-runtime:deploy` command | Next.js-specific validator | 39-02 |
| `verify:runtime` command | Duplicated preflight command | 39-02 |
| `dev` command | Routed through deleted wrapper | 39-02 |
| `run-web-command.mjs` | Wrapper for removed apps/web | 39-02 |
| `load-web-env.mjs` | Path resolver for removed apps/web | 39-02 |
| `verify-migration.sh` | Phase 33 historical scripts | 39-03 |
| `verify-migration.ps1` | Phase 33 historical scripts | 39-03 |
| `check-migrated-stack-validators.mjs` | Migrated-stack validator | 39-03 |
| `build-hostinger.mjs` | Hostinger build for removed apps/web | 39-03 |
| `hostinger-entry.js` | Hostinger entry for removed apps/web | 39-03 |

---

## Preserved Surfaces

| Surface | Status | Verification |
|---------|--------|--------------|
| `apps/web-vite` | ✅ **Sole supported web surface** | `pnpm --filter @khanect/web-vite run check` |
| `dev:web-vite:vp` command | ✅ Active | Routes to apps/web-vite |
| `build:web-vite:vp` command | ✅ Active | Routes to apps/web-vite |
| `check:web-vite:vp` command | ✅ Active | Routes to apps/web-vite |
| `test:web-vite:vp` command | ✅ Active | Routes to apps/web-vite |
| `@khanect/ui` | ✅ Preserved | Shared UI package |
| `@khanect/data-layer` | ✅ Preserved | Shared data layer |
| `@khanect/shared` | ✅ Preserved | Shared utilities |
| `@khanect/api-client` | ✅ Preserved | API client package |
| `apps/mobile-patient` | ✅ Preserved | Patient mobile app |
| `apps/mobile-staff` | ✅ Preserved | Staff mobile app |

---

## Verification Run

### Filesystem Verification
```bash
# ✅ apps/web completely removed
test ! -d apps/web

# ✅ apps/web-vite preserved
test -d apps/web-vite

# ✅ Legacy scripts removed
test ! -f scripts/run-web-command.mjs
test ! -f scripts/build-hostinger.mjs
test ! -f scripts/hostinger-entry.js
test ! -f scripts/verify-migration.sh
test ! -f scripts/verify-migration.ps1
```

### Build Verification
```bash
# ✅ web-vite typecheck and build pass
pnpm --filter @khanect/web-vite run check      # PASSED
pnpm --filter @khanect/web-vite run build      # PASSED
```

### Package.json Verification
```bash
# ✅ No blocked commands remain
node -e "const s=require('./package.json').scripts; 
  const blocked=['build:web','build:web:deploy','preflight:web-runtime','preflight:web-runtime:deploy','verify:runtime','dev'];
  blocked.forEach(k => { if (k in s) { console.log('FOUND:', k); process.exit(1); } });
  console.log('All blocked commands removed: OK');"
```

---

## Impact Summary

| Metric | Value |
|--------|-------|
| Files Removed | ~22,133+ (mostly apps/web node_modules/.next) |
| Source Files Removed | ~636 (apps/web/src) |
| Scripts Removed | 8 files |
| Commands Removed | 6 from package.json |
| Packages Pruned | 705 from pnpm-lock.yaml |
| Space Freed | ~4.2 GB |

---

## WEB-01 Requirement Completion

**Requirement WEB-01:** Eliminate dead or duplicate web modules tied to legacy paths while preserving the shipped web surface.

| Criteria | Status |
|----------|--------|
| Dead/duplicate web modules removed | ✅ Complete |
| Supported web runtime path clear | ✅ apps/web-vite is sole surface |
| No regression in shipped behavior | ✅ Verified via build/check |

---

## Deferred Work

None. Phase 39 is complete. All planned cleanup for the web surface has been executed.

---

## Next Steps

**Phase 40: Mobile Surface Cleanup**

Run: `/gsd:discuss-phase 40`

Phase 40 will target:
- Mixed icon sets (lucide-react-native imports)
- Placeholder patient screens
- Legacy mobile API fallback wiring
- Dead mobile wrappers and services

---

## Related Documentation

- [39-01-SUMMARY.md](./39-01-SUMMARY.md) - Legacy apps/web removal details
- [39-02-SUMMARY.md](./39-02-SUMMARY.md) - Blocked root scripts removal details
- [39-03-SUMMARY.md](./39-03-SUMMARY.md) - Migration scripts cleanup details
- [MASTER-AUDIT.md](../../codebase/cleanup/MASTER-AUDIT.md) - Updated with Phase 39 completion
- [sections/web.md](../../codebase/cleanup/sections/web.md) - Updated web inventory
