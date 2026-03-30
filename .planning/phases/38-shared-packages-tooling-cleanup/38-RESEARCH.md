---
phase: 38-shared-packages-tooling-cleanup
researched: 2026-03-30
status: complete
source: strict gsd plan-phase research
---

# Phase 38 Research

## Objective

Research how to implement Phase 38: Shared Packages & Tooling Cleanup.

Answer: what needs to be true for planning to remove stale shared/tooling surfaces without indirectly resolving the blocked `apps/web` versus `apps/web-vite` ambiguity.

## Inputs Reviewed

- `.planning/phases/38-shared-packages-tooling-cleanup/38-CONTEXT.md`
- `.planning/REQUIREMENTS.md`
- `.planning/STATE.md`
- `.planning/ROADMAP.md`
- `.planning/phases/37-dead-code-inventory-safety-rails/37-SUMMARY.md`
- `.planning/codebase/cleanup/MASTER-AUDIT.md`
- `.planning/codebase/cleanup/sections/shared-tooling.md`
- `.planning/codebase/cleanup/VERIFICATION-MATRIX.md`
- `package.json`
- `pnpm-workspace.yaml`
- `scripts/run-web-command.mjs`
- `scripts/lib/load-web-env.mjs`
- `scripts/preflight-web-runtime.mjs`
- `scripts/build-hostinger.mjs`
- `packages/shared/package.json`
- `packages/data-layer/package.json`
- `packages/api-client/package.json`
- `packages/ui/package.json`
- `apps/web-vite/package.json`
- dedicated subagent research tracks for tooling, package contracts, and `@khanect/ui`

## Phase Constraints

1. Phase 38 can aggressively simplify non-ambiguous shared/tooling duplication, but it cannot use script cleanup to decide the canonical web runtime path.
2. `packages/shared`, `packages/data-layer`, and `packages/api-client` are protected keep-surfaces. Cleanup is internal consolidation, not package removal.
3. Every meaningful cleanup commit must pass the full Phase 38 verification matrix.
4. Surviving workflow names should move toward fully explicit naming where the runtime path is already proven.

## Research Findings

### 1. Root tooling has one clear duplicate and several blocked compat surfaces

- `dev` and `dev:web` are exact duplicates today. Both resolve to `node scripts/run-web-command.mjs dev`, making `dev:web` the clearest first removal candidate.
- `build:web` remains blocked because `scripts/run-web-command.mjs` calls `loadWebEnv()`, and `loadWebEnv()` still hardcodes `apps/web` as `appDir`.
- `build`, `build:web:deploy`, `preflight:web-runtime`, `preflight:web-runtime:deploy`, `verify:runtime`, and Hostinger-facing build/start surfaces all remain transitively tied to the same `apps/web` wrapper path.
- `dev:web-vite:vp`, `build:web-vite:vp`, `check:web-vite:vp`, and `test:web-vite:vp` are active explicit migrated-web commands. They should be treated as the explicit `web-vite` family, not silently merged into blocked root compat names.

Planning implication:
- Split script work into safe duplicate removal plus naming/retention rules. Do not retarget blocked root web commands in Phase 38.

### 2. `@khanect/shared` is protected, but its root barrel appears broader than current consumers

- `packages/shared/src/index.ts` re-exports types, validators, Supabase helpers, constants, navigation, and mobile UI.
- Current shipped mobile consumers visibly depend on:
  - mobile UI primitives/tokens/personas
  - `@khanect/shared/navigation`
  - the `Database` type from shared Supabase helpers
- I found no strong shipped-consumer evidence for shared validators/constants or the broader Supabase helper surface through scoped app imports.

Planning implication:
- Treat `packages/shared` as keep, but research-backed review should target over-broad root exports and stale internal helper surfaces before touching package existence.

### 3. `@khanect/data-layer` is the broadest protected barrel and likely contains the highest-value internal trims

- `packages/data-layer/src/index.ts` exports contracts, query keys, runtime types, query-option builders, and hooks for tenant, schedule, patients, staff, billing, compliance, documents, statistics, facilities, fulfillment, tasks, wards, and alerts.
- Real shipped consumers cover a narrower subset:
  - `apps/web-vite` actively uses tenant, schedule, patients, staff, facilities, fulfillment, AI, and the query client
  - mobile uses runtime creation, query client, schedule, billing, compliance, tasks, wards, alerts, and patient detail
- `documents` and `statistics` are the strongest internal review candidates:
  - `packages/data-layer` still exports shared query-options/hooks for them
  - current `apps/web-vite` routes fetch those domains through app-local server-fns instead

Planning implication:
- Phase 38 can target data-layer barrel narrowing or internal dead-surface removal, but only with alias-aware verification across `web-vite` and mobile consumers.

### 4. `@khanect/api-client` is protected because legacy consumers still rely on alias-only subpaths

- The package manifest exports only `"."`.
- Legacy `apps/web` code still imports `@khanect/api-client/schemas` through tsconfig path aliasing rather than the package exports map.
- Mobile apps use only root exports and mobile contract/trpc client surfaces.

Planning implication:
- Do not narrow `@khanect/api-client` exports or package structure in Phase 38 unless the legacy `apps/web` subpath consumers are first removed or formalized. This is a contract-hardening problem, not a dead-package problem.

### 5. `@khanect/ui` is active, narrow, and duplicated against legacy web UI, but still review-only

- `packages/ui` exports only `cn`, `Card*`, `Table*`, and `Skeleton`, plus a generic `./components/*` subpath export.
- `apps/web-vite` depends on it directly and aliases package source in tsconfig.
- The package components substantially overlap with legacy `apps/web/src/components/ui` primitives.
- `apps/web-vite` has concentrated but real usage:
  - a smaller set of table surfaces import full UI primitives
  - many shell/AI files import only `cn`
- `apps/web-vite` also contains intentional local divergence, including a local `Skeleton` and a route-local `Field` implementation.

Planning implication:
- Keep `packages/ui` as review-only for Phase 38. Safe work here is consumer/evidence hardening or clearly unused surface cleanup, not broad consolidation that would implicitly choose between legacy `apps/web` UI and migrated `web-vite` UI.

### 6. Verification has to follow alias wiring, not just package manifests

- `apps/web-vite` and both mobile apps map `@khanect/data-layer` and `@khanect/api-client` directly to `src`.
- mobile maps `@khanect/shared` to built `dist`.
- That means cleanup can break consumers even when the package `exports` map still looks valid.

Planning implication:
- Every plan must include grep- or config-level checks for alias-dependent consumers, not only package-level typechecks.

## Recommended Planning Shape

### Recommended Plan 01

Root tooling cleanup and explicit workflow naming:
- remove exact duplicate aliases like `dev:web`
- classify blocked root compat commands versus explicit `web-vite` commands
- preserve blocked root web wrappers without retargeting them

### Recommended Plan 02

Protected shared contract cleanup:
- review and narrow over-broad `packages/shared` root exports where shipped consumers do not require them
- review and narrow low-signal internal surfaces in `packages/data-layer`, starting with `documents` and `statistics`
- preserve alias-backed compatibility for `@khanect/api-client`

### Recommended Plan 03

`@khanect/ui` evidence hardening and low-risk cleanup:
- prove exact consumer shape
- remove only clearly unused package surfaces if verification holds
- defer any broad UI-source consolidation to the later web cleanup phase

### Recommended Plan 04

Phase closeout and cleanup accounting:
- update cleanup summaries with what was removed, what stayed blocked, and why
- keep the Phase 37 audit inventory aligned with actual removals and retained surfaces

## Risks To Carry Into Planning

1. Renaming or deleting blocked root scripts could falsely imply that `web-vite` is the canonical root runtime before Phase 39 proves it.
2. Package cleanup that ignores tsconfig alias wiring can break `web-vite`, mobile, or legacy `apps/web` consumers without touching package manifests.
3. `packages/ui` looks redundant against legacy web UI, but deleting or merging it prematurely would collapse a still-active comparison boundary between `apps/web` and `apps/web-vite`.
4. `@khanect/api-client` subpath usage in legacy `apps/web` is a live compatibility constraint even if the package manifest suggests otherwise.

## Validation Architecture

Phase 38 validation should be command-matrix based, with the same full scoped gate after every meaningful cleanup commit.

### Quick validation loop

Run after every meaningful cleanup commit:

```bash
node scripts/audit-cleanup-candidates.mjs --json
pnpm --filter @khanect/shared run typecheck
pnpm --filter @khanect/data-layer run typecheck
pnpm --filter @khanect/api-client run typecheck
pnpm --filter @khanect/web-vite run check
rg -n "\"dev:web\"|\"build:web\"|\"dev:web-vite:vp\"|\"build:web-vite:vp\"" package.json
```

### Targeted proof commands for review surfaces

Use when the related surface is touched:

```bash
rg -n "@khanect/api-client/schemas" apps/web/src
rg -n "documentsListQueryOptions|statisticsOverviewQueryOptions|useDocumentsListQuery|useStatisticsOverviewQuery" apps/web-vite packages/data-layer/src
rg -n "@khanect/ui" apps packages
rg -n "from '@khanect/shared'|from '@khanect/shared/navigation'" apps/mobile-patient/src apps/mobile-staff/src
```

### Manual interpretation rules

- If a root script still reaches `apps/web` through `run-web-command` or `loadWebEnv`, it stays blocked in Phase 38.
- If a package surface is only reachable through tsconfig aliasing, treat it as live until grep-backed proof and consumer verification say otherwise.
- If `packages/ui` cleanup would require choosing between legacy web UI and migrated web UI, defer it to Phase 39.

## Recommendation

Proceed to planning with 3-4 plans:
- tooling duplicates and explicit naming
- protected shared barrel/internal cleanup
- `packages/ui` review-only evidence cleanup
- phase closeout and audit alignment

This gives Phase 38 real deletion/consolidation work without violating the Phase 37 web ambiguity blocker.
