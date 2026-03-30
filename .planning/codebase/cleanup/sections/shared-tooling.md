# Shared and Tooling Inventory

This section records the current role, evidence tier, status, reason, and verification command for shared packages and repeated workspace tooling. A `candidate` or `review` row does not mean "delete now" — it means the later cleanup phase has concrete evidence to confirm or reject.

**Updated:** 2026-03-30 (after Phase 38 completion)

## Root Scripts

| Path or Group | Current Role | Evidence Tier | Status | Reason / Dependency | Verification |
|---------------|--------------|---------------|--------|---------------------|--------------|
| `package.json:scripts.dev` | Primary root web dev entrypoint | `runtime-backed` | `keep` | Root web workflows still rely on it while the supported web path remains ambiguous | `rg -n "\"dev\":" package.json` |
| ~~`package.json:scripts.dev:web`~~ | ~~Duplicate alias of `dev`~~ | ~~`runtime-backed`~~ | ~~**Removed**~~ | ~~Exact duplicate of `dev`; removed in Phase 38~~ | ~~`node -e "const s=require('./package.json').scripts; process.exit(s.dev===s['dev:web']?0:1)"`~~ |
| `package.json:scripts.build:web` | Root web build entrypoint | `runtime-backed` | `blocked` | Still targets the legacy wrapper path, so it cannot be simplified until the web ambiguity is resolved (Phase 39) | `rg -n "\"build:web\"" package.json scripts/run-web-command.mjs scripts/lib/load-web-env.mjs` |
| `package.json:scripts.build:web:deploy` | Root web deploy build | `runtime-backed` | `blocked` | Blocked pending Phase 39 resolution | `rg -n "\"build:web:deploy\"" package.json` |
| `package.json:scripts.preflight:web-runtime` | Runtime verification | `runtime-backed` | `blocked` | Blocked pending Phase 39 resolution | `rg -n "\"preflight:web-runtime\"" package.json` |
| `package.json:scripts.preflight:web-runtime:deploy` | Deploy verification | `runtime-backed` | `blocked` | Blocked pending Phase 39 resolution | `rg -n "\"preflight:web-runtime:deploy\"" package.json` |
| `package.json:scripts.dev:web-vite:vp` | Migrated web dev entrypoint | `build-backed` | `supported` | Active and supported for apps/web-vite | `rg -n "\"dev:web-vite:vp\"" package.json` |
| `package.json:scripts.build:web-vite:vp` | Migrated web build entrypoint | `build-backed` | `supported` | Active and supported for apps/web-vite | `rg -n "\"build:web-vite:vp\"" package.json` |
| `package.json:scripts.check:web-vite:vp` | Migrated web verification entrypoint | `build-backed` | `supported` | Still required for the shipped web-vite surface | `rg -n "\"check:web-vite:vp\"" package.json` |
| `package.json:scripts.test:web-vite:vp` | Migrated web test entrypoint | `build-backed` | `supported` | Still required for the shipped web-vite surface | `rg -n "\"test:web-vite:vp\"" package.json` |

## Workspace Configuration

| Path or Group | Current Role | Evidence Tier | Status | Reason / Dependency | Verification |
|---------------|--------------|---------------|--------|---------------------|--------------|
| `pnpm-workspace.yaml` | Workspace package boundary | `build-backed` | `keep` | Defines the monorepo package scope used by all workspace tooling | `rg -n "apps/\\*|packages/\\*" pnpm-workspace.yaml` |
| `vitest.config.ts` | Root test runner configuration | `build-backed` | `keep` | Still anchors root Vitest workflows used across packages | `Test-Path vitest.config.ts` |

## Shared Packages

### @khanect/shared

| Export/Path | Current Role | Evidence Tier | Status | Reason / Dependency | Verification |
|-------------|--------------|---------------|--------|---------------------|--------------|
| `types/*` (root export) | Cross-surface type contracts | `build-backed` | `keep` | Active consumers: Database types in mobile apps, types in apps/web | `rg -n "from '@khanect/shared'" apps/ packages/` |
| `navigation/*` (root export) | Mobile navigation contracts | `build-backed` | `keep` | Active consumers: mobile-staff and mobile-patient apps | `rg -n "from '@khanect/shared/navigation'" apps/mobile-*/src` |
| `mobile-ui/*` (root export) | Mobile UI primitives | `build-backed` | `keep` | Active consumers: mobile-staff and mobile-patient apps (EmptyState, SurfaceCard, ScreenHeader, ErrorState, etc.) | `rg -n "from '@khanect/shared/mobile-ui'" apps/mobile-*/src` |
| ~~`validators/*` (root export)~~ | ~~Validation utilities~~ | ~~`build-backed`~~ | ~~**Removed**~~ | ~~No root-level consumers found in Phase 38~~ | ~~`rg -n "from '@khanect/shared'" apps/ packages/ \| findstr validators`~~ |
| ~~`constants/*` (root export)~~ | ~~Shared constants~~ | ~~`build-backed`~~ | ~~**Removed**~~ | ~~No root-level consumers found in Phase 38~~ | ~~`rg -n "from '@khanect/shared'" apps/ packages/ \| findstr constants`~~ |
| ~~`supabase/client` (root export)~~ | ~~Supabase client~~ | ~~`build-backed`~~ | ~~**Removed**~~ | ~~Consumers use subpath `@khanect/shared/supabase` instead~~ | ~~`rg -n "from '@khanect/shared'" apps/ packages/ \| findstr supabase`~~ |
| `./supabase` (subpath export) | Direct subpath import | `build-backed` | `keep` | Active consumers in mobile apps | `rg -n "from '@khanect/shared/supabase'" apps/ packages/` |
| `./types` (subpath export) | Direct subpath import | `build-backed` | `keep` | Available for direct subpath import | `rg -n "from '@khanect/shared/types'" apps/ packages/` |
| `./validators` (subpath export) | Direct subpath import | `build-backed` | `keep` | Available for direct subpath import if needed | `rg -n "from '@khanect/shared/validators'" apps/ packages/` |
| `./navigation` (subpath export) | Direct subpath import | `build-backed` | `keep` | Active consumers use this subpath | `rg -n "from '@khanect/shared/navigation'" apps/ packages/` |

### @khanect/data-layer

| Export/Path | Current Role | Evidence Tier | Status | Reason / Dependency | Verification |
|-------------|--------------|---------------|--------|---------------------|--------------|
| Root exports (other) | Data contracts and hooks | `build-backed` | `keep` | Consumed by web-vite and both mobile apps | `pnpm --filter @khanect/data-layer run typecheck && rg -n "from '@khanect/data-layer'" apps/ packages/` |
| ~~`documents/contracts`~~ | ~~Document contracts~~ | ~~`build-backed`~~ | ~~**Removed**~~ | ~~No consumers found; apps/web-vite uses local server-fns~~ | ~~`rg -n "from '@khanect/data-layer'" apps/ packages/ \| findstr documents`~~ |
| ~~`documents/query-options`~~ | ~~Document query options~~ | ~~`build-backed`~~ | ~~**Removed**~~ | ~~No consumers found~~ | ~~`rg -n "documentsListQueryOptions" apps/ packages/`~~ |
| ~~`documents/hooks`~~ | ~~Document hooks~~ | ~~`build-backed`~~ | ~~**Removed**~~ | ~~No consumers found~~ | ~~`rg -n "useDocumentsListQuery" apps/ packages/`~~ |
| ~~`statistics/contracts`~~ | ~~Statistics contracts~~ | ~~`build-backed`~~ | ~~**Removed**~~ | ~~No consumers found; apps/web-vite uses local server-fns~~ | ~~`rg -n "from '@khanect/data-layer'" apps/ packages/ \| findstr statistics`~~ |
| ~~`statistics/query-options`~~ | ~~Statistics query options~~ | ~~`build-backed`~~ | ~~**Removed**~~ | ~~No consumers found~~ | ~~`rg -n "statisticsOverviewQueryOptions" apps/ packages/`~~ |
| ~~`statistics/hooks`~~ | ~~Statistics hooks~~ | ~~`build-backed`~~ | ~~**Removed**~~ | ~~No consumers found~~ | ~~`rg -n "useStatisticsOverviewQuery" apps/ packages/`~~ |

**Note:** `documents/statistics -> removed because apps/web-vite had no @khanect/data-layer consumer imports`. apps/web-vite uses documents and statistics functionality via local server-fns (`app/lib/server-fns/documents.ts`, `app/lib/server-fns/statistics.ts`) directly.

### @khanect/api-client

| Export/Path | Current Role | Evidence Tier | Status | Reason / Dependency | Verification |
|-------------|--------------|---------------|--------|---------------------|--------------|
| Root exports | API client contracts | `build-backed` | `keep` | Consumed by web and mobile apps | `pnpm --filter @khanect/api-client run typecheck` |
| `./schemas` (subpath export) | Schema contracts | `build-backed` | `keep` | Legacy apps/web still imports from `@khanect/api-client/schemas` | `rg -n "from '@khanect/api-client/schemas'" apps/web/src` |

`Phase 38 preserved @khanect/api-client compatibility because legacy apps/web still imports @khanect/api-client/schemas.`

Evidence:
- `apps/web/src/server/trpc/routers/compliance.ts` imports from `@khanect/api-client/schemas`
- `apps/web/src/lib/compliance/service.ts` imports types from `@khanect/api-client/schemas`
- `apps/web/src/features/provider/components/ProviderComplianceCopilotSidebar.tsx` imports from `@khanect/api-client/schemas`

### @khanect/ui

| Export/Path | Current Role | Evidence Tier | Status | Reason / Dependency | Verification |
|-------------|--------------|---------------|--------|---------------------|--------------|
| Root `.` export | UI primitives (cn, Card, Table, Skeleton) | `build-backed` | `keep` | Active consumer: apps/web-vite (13 files normalized to root export in Phase 38) | `rg -n "from '@khanect/ui'" apps/ packages/` |
| ~~`./lib/utils` subpath~~ | ~~cn utility export~~ | ~~`build-backed`~~ | ~~**Removed**~~ | ~~Normalized to root export; zero matches after Phase 38~~ | ~~`rg -n "from '@khanect/ui/lib/utils'" apps/ packages/`~~ |
| ~~`./components/*` subpath~~ | ~~Component subpaths~~ | ~~`build-backed`~~ | ~~**Removed**~~ | ~~No consumers found in Phase 38~~ | ~~`rg -n "from '@khanect/ui/components'" apps/ packages/`~~ |

`./lib/utils -> removed because repo-wide rg returned 0 matches`

`./components/* -> removed because repo-wide rg returned 0 matches`

## Section Highlights (Phase 38 Outcomes)

- ✅ First cleanup candidate completed: `dev:web` removed because it duplicated `dev` exactly
- ⛔ First blocked tooling surface remains: `build:web` still routes through unresolved root web wrapper (Phase 39)
- ✅ Highest-signal review package resolved: `packages/ui` exports normalized to root contract
- ✅ Shared packages trimmed: `@khanect/shared` and `@khanect/data-layer` stale exports removed
- ⛔ Web ambiguity deferred: `apps/web` versus `apps/web-vite` remains for Phase 39

## Requirements Traceability

| Requirement | Description | Phase 38 Status |
|-------------|-------------|-----------------|
| SIMP-01 | Remove unused shared exports without breaking consumers | ✅ Completed |
| SIMP-02 | Remove stale scripts and duplicate task entrypoints | ✅ Completed |

`SIMP-02 completed in Phase 38 by removing non-ambiguous duplicate workflows; blocked root compat commands remain explicit blockers for Phase 39 rather than supported duplicate paths.`

`apps/web versus apps/web-vite ambiguity remains deferred to Phase 39`
