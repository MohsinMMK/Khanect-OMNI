# Master Cleanup Audit

**Generated:** 2026-03-30  
**Updated:** 2026-03-30 (Phase 38 complete)  
**Source tool:** `node scripts/audit-cleanup-candidates.mjs`  
**Milestone:** `v3.1 Codebase Simplification`

## Root Findings

1. Root `dev` and `build:web` workflows still route through [scripts/run-web-command.mjs](D:/Khanect%20OMNI/scripts/run-web-command.mjs), which resolves [apps/web](D:/Khanect%20OMNI/apps/web/package.json) through [load-web-env.mjs](D:/Khanect%20OMNI/scripts/lib/load-web-env.mjs).
2. `apps/web-vite` is the shipped and operationally relevant web surface for v3.1. The root workspace exposes dedicated `web-vite` commands.
3. The web surface is currently an ambiguity pair: `apps/web` is still root-runtime-backed (blocked commands), while `apps/web-vite` is the supported shipped surface. This ambiguity is deferred to Phase 39.
4. Mobile apps, shared packages, and backend services all show active evidence and are preserved as keep surfaces.

## Phase 38 Summary

Phase 38 (Shared Packages & Tooling Cleanup) completed on 2026-03-30 with the following removals:

### Removed Scripts
- `dev:web` - exact duplicate of `dev` (SIMP-02)

### Removed Shared Package Exports
**@khanect/shared:**
- `validators` root export (no consumers)
- `supabase/client` root export (consumers use subpath)
- `constants` root export (no consumers)

**@khanect/data-layer:**
- `documents` exports (contracts, query-options, hooks)
- `statistics` exports (contracts, query-options, hooks)

**@khanect/ui:**
- `./lib/utils` subpath export (normalized to root export)
- `./components/*` subpath exports (no consumers)

### Preserved Blockers
- `build:web`, `build:web:deploy`, `preflight:web-runtime`, `preflight:web-runtime:deploy` - blocked pending Phase 39
- `@khanect/api-client/schemas` - preserved for legacy apps/web compatibility
- `@khanect/shared` types, navigation, mobile-ui root exports - active consumers

## Root Script Entry Points

| Script | Current Target | Status |
|--------|----------------|--------|
| `dev` | `scripts/run-web-command.mjs dev` | Keep (blocked on web ambiguity) |
| ~~`dev:web`~~ | ~~`scripts/run-web-command.mjs dev`~~ | **Removed in Phase 38** |
| `build:web` | `scripts/run-web-command.mjs build` | Blocked (Phase 39) |
| `build:web:deploy` | `scripts/run-web-command.mjs build` after preflight | Blocked (Phase 39) |
| `dev:web-vite:vp` | `apps/web-vite` Vite+ dev | Supported |
| `build:web-vite:vp` | `apps/web-vite` Vite+ build | Supported |
| `check:web-vite:vp` | `@khanect/web-vite` check | Supported |
| `test:web-vite:vp` | `apps/web-vite` Vite+ test | Supported |
| `dev:mobile-patient` | `mobile-patient:dev` | Supported |
| `dev:mobile-staff` | `mobile-staff:dev` | Supported |
| `verify:encore-infra` | backend Encore verification | Supported |

## Top-Level Inventory

| Section | Current Role | Evidence Tier | Status | Reason / Dependency | Verification |
|---------|--------------|---------------|--------|---------------------|--------------|
| `apps/web` | Root web wrapper target | `runtime-backed` | `blocked` | Root wrappers still resolve this app; blocked pending Phase 39 resolution | `node scripts/audit-cleanup-candidates.mjs` and verify root web commands before any removal |
| `apps/web-vite` | Migrated web surface | `build-backed` | `supported` | Dedicated root/package scripts and v3.0 shipped artifacts keep it active | `pnpm --filter @khanect/web-vite run typecheck` and shipped v3.0 verification paths |
| `apps/mobile-patient` | Patient mobile app | `build-backed` | `supported` | Dedicated root dev script and active Expo package manifest | `pnpm --filter @khanect/mobile-patient run typecheck` |
| `apps/mobile-staff` | Staff mobile app | `build-backed` | `supported` | Dedicated root dev script and active Expo package manifest | `pnpm --filter @khanect/mobile-staff run typecheck` |
| `packages/shared` | Shared cross-surface foundation | `build-backed` | `keep` | Consumed by web and mobile apps; trimmed stale exports in Phase 38 | `pnpm --filter @khanect/shared run typecheck` |
| `packages/data-layer` | Shared migrated-stack data foundation | `build-backed` | `keep` | Consumed by `web-vite` and both mobile apps; trimmed documents/statistics exports in Phase 38 | `pnpm --filter @khanect/data-layer run typecheck` |
| `packages/api-client` | Shared API client contracts | `build-backed` | `keep` | Consumed by web and mobile apps; schemas preserved for legacy compatibility | `pnpm --filter @khanect/api-client run typecheck` |
| `packages/ui` | Migrated web UI package | `build-backed` | `keep` | Consumed by `web-vite`; normalized to root export contract in Phase 38 | `rg -n "@khanect/ui" apps packages` |
| `services/backend` | Backend and AI service root | `build-backed` | `protected` | Go module exists and Encore verification remains active; also overlaps with carryover obligations | `cd services/backend && go test ./...` |

## Next Section Reports

- `sections/shared-tooling.md` — updated for Phase 38 completion
- `sections/web.md` — created
- `sections/mobile.md` — created
- `sections/backend-agent.md` — created

## Shared and Tooling Highlights

- ✅ `package.json:scripts.dev:web` removed in Phase 38 (was duplicate of `dev`)
- ⛔ `package.json:scripts.build:web` remains blocked by unresolved web-path ambiguity (Phase 39)
- ✅ `packages/ui` exports normalized to root contract in Phase 38
- ✅ `packages/shared` stale root exports removed in Phase 38
- ✅ `packages/data-layer` documents/statistics exports removed in Phase 38

## Web Highlights

- [sections/web.md](./sections/web.md) records `apps/web` and `apps/web-vite` as the current web ambiguity pair.
- Phase 38 deferred `apps/web` vs `apps/web-vite` resolution to Phase 39.
- `scripts/verify-migration.sh` and `scripts/verify-migration.ps1` are candidates for Phase 39 cleanup.
- Hostinger build and start scripts remain blocked because they still point at `apps/web`.

## Mobile Highlights

- [sections/mobile.md](./sections/mobile.md) records both Expo apps as supported surfaces rather than dead-code candidates.
- The patient app's remaining `lucide-react-native` imports are mobile simplification candidates for Phase 40.
- Legacy mobile API fallback wiring and placeholder patient screens remain review-only until runtime or product intent is confirmed.

## Backend and Agent Highlights

- [sections/backend-agent.md](./sections/backend-agent.md) preserves `services/backend`, ABDM, and LiveKit voice surfaces as protected carryover-sensitive code.
- The AI compatibility layer is the highest-signal backend cleanup review area because it explicitly advertises compatibility-mode behavior.
- Stubbed backend service paths are recorded as review candidates, not deletion approvals.
