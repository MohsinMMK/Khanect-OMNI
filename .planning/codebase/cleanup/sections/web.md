# Web Surface Inventory

**Phase 39 completed:** apps/web removed, web-vite is the sole supported web surface (2026-03-30)

This section records the current role, evidence tier, status, reason, and verification command for web runtime surfaces.

| Path or Group | Current Role | Evidence Tier | Status | Reason / Dependency | Verification |
|---------------|--------------|---------------|--------|---------------------|--------------|
| ~~`apps/web`~~ | ~~Legacy Next.js surface~~ | ~~`runtime-backed`~~ | **removed** | Removed in Phase 39 - superseded by web-vite | N/A |
| `apps/web-vite` | Migrated TanStack Start web app | `build-backed` | `supported` | Sole supported web surface after Phase 39 cleanup | `pnpm --filter @khanect/web-vite run check` |
| ~~`scripts/run-web-command.mjs`~~ | ~~Root web command wrapper~~ | ~~`runtime-backed`~~ | **removed** | Deleted in Phase 39 - targeted removed apps/web | N/A |
| ~~`scripts/lib/load-web-env.mjs`~~ | ~~App directory resolver~~ | ~~`runtime-backed`~~ | **removed** | Deleted in Phase 39 - resolved to removed apps/web | N/A |
| ~~`scripts/build-hostinger.mjs`~~ | ~~Hostinger build path~~ | ~~`runtime-backed`~~ | **removed** | Deleted in Phase 39 - built removed apps/web | N/A |
| ~~`scripts/hostinger-entry.js`~~ | ~~Hostinger start path~~ | ~~`runtime-backed`~~ | **removed** | Deleted in Phase 39 - started removed apps/web | N/A |
| ~~`scripts/verify-migration.sh`~~ | ~~Migration comparison script~~ | ~~`build-backed`~~ | **removed** | Deleted in Phase 39 - Phase 33 historical artifact | N/A |
| ~~`scripts/verify-migration.ps1`~~ | ~~Migration comparison script~~ | ~~`build-backed`~~ | **removed** | Deleted in Phase 39 - Phase 33 historical artifact | N/A |
| `apps/web-vite` ported or adapted modules | TanStack migration leftovers copied from `apps/web` | `build-backed` | `review` | Adapted or ported modules may be intentional, but they should be reviewed for stale duplication | `rg -n "Adapted from|Ported from|until the full migration" apps/web-vite` |

## Section Highlights

- ✅ The `apps/web` versus `apps/web-vite` ambiguity has been resolved in Phase 39.
- ✅ `apps/web-vite` is the sole supported web surface.
- ✅ All blocked scripts and commands targeting `apps/web` have been removed.
- ✅ `verify-migration` scripts removed as they are no longer needed.
- ✅ Hostinger scripts removed; web-vite deployment is the active path.
