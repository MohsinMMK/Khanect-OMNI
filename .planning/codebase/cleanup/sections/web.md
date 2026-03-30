# Web Surface Inventory

This section records the current role, evidence tier, status, reason, and verification command for web runtime surfaces and migration leftovers. Anything marked `ambiguous`, `blocked`, or `review` stays preserved until Phase 39 proves the shipped web path end to end.

| Path or Group | Current Role | Evidence Tier | Status | Reason / Dependency | Verification |
|---------------|--------------|---------------|--------|---------------------|--------------|
| `apps/web` | Root web wrapper target and Hostinger Next.js surface | `runtime-backed` | `ambiguous` | Root `dev`, `build:web`, Hostinger build, and Hostinger start scripts still resolve this app, but milestone `v3.0` archived `apps/web-vite` as the migrated shipped web surface | `node scripts/audit-cleanup-candidates.mjs` |
| `apps/web-vite` | Migrated TanStack Start web app | `build-backed` | `supported` | Dedicated root/package dev, build, check, and test entrypoints still keep this app active and shipped | `pnpm --filter @khanect/web-vite run check` |
| `scripts/run-web-command.mjs` plus `scripts/lib/load-web-env.mjs` | Root web command wrapper and app directory resolver | `runtime-backed` | `blocked` | These wrappers still mediate the default web runtime and currently preserve the `apps/web` path, so they cannot be simplified until the supported web target is decided | `rg -n "run-web-command|load-web-env|appDir" scripts/run-web-command.mjs scripts/lib/load-web-env.mjs` |
| `scripts/build-hostinger.mjs` plus `scripts/hostinger-entry.js` | Hostinger build and start path for the production Node surface | `runtime-backed` | `blocked` | Both scripts still build or start `apps/web`, so removal requires replacement proof for deployment and local `start` behavior | `rg -n "apps/web|Next.js" scripts/build-hostinger.mjs scripts/hostinger-entry.js package.json` |
| `scripts/verify-migration.sh` plus `scripts/verify-migration.ps1` | Historical Next-vs-TanStack migration comparison scripts | `build-backed` | `candidate` | These scripts still compare both web apps but no root workflow depends on them directly; they look like cleanup candidates once the supported path is no longer ambiguous | `rg -n "verify-migration" scripts package.json` |
| `apps/web-vite` ported or adapted modules | TanStack migration leftovers copied from `apps/web` | `build-backed` | `review` | Adapted or ported modules may be intentional, but they should be reviewed for stale duplication during Phase 39 instead of being left implicit | `rg -n "Adapted from|Ported from|until the full migration" apps/web-vite` |

## Section Highlights

- The first hard blocker for web cleanup is the unresolved `apps/web` versus `apps/web-vite` runtime decision.
- `verify-migration` scripts are the cleanest web-specific removal candidates once that ambiguity is resolved.
- Hostinger and root wrapper scripts remain protected-by-dependency because they still point at `apps/web` today.
