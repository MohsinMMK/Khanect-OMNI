# Priority 2 Full Implementation - Execution Status

Date: 2026-03-01
Branch: `priority-2-batch1`

## Scope

Priority 2 target remains:
1. Migrate monorepo tooling from Bun workspace to Nx + pnpm.
2. Replace `/api/v1/*` API usage with Next BFF tRPC (`/api/trpc`).
3. Remove legacy `/api/v1/**` routes and REST client layers after migration.

## Completed So Far

### Baseline Stabilization
- Fixed baseline before migration and verified JS/TS tests green (`349` tests).

### Batch 1 Completed (Workstream A)
- Migrated workspace to pnpm + Nx (`pnpm-workspace.yaml`, `pnpm-lock.yaml`, `nx.json`, `tsconfig.base.json`).
- Registered Nx projects for web/mobile/shared/api-client/backend/ai.
- Migrated root/app scripts from Bun to pnpm/Nx.

### Batch 2 Completed (Workstream B + C)
- Added Next BFF tRPC endpoint and server core (`context`, `trpc`, `router`, `/api/trpc/[trpc]`).
- Added domain routers (`schedule`, `mobile`, `abdm`).
- Expanded `@khanect/api-client` with schemas + shared tRPC client bootstrap.

### Batch 3 Completed (Cutover + Blocker Fixes)
- Removed legacy web route tree `apps/web/src/app/api/v1/**`.
- Removed legacy web REST client layer `apps/web/src/lib/api/**` and related tests.
- Migrated active web + mobile caller layers to tRPC.
- Updated route guards/tests to `/api/trpc` assumptions.
- Removed runtime `/api/v1` bridge path strings from tRPC bridge by introducing symbolic route keys in:
  - `apps/web/src/server/trpc/routers/{schedule,mobile,abdm}.ts`
  - `apps/web/src/server/legacy-api/dispatch.ts`
- Fixed validation blockers found during gate runs:
  - mobile staff Vitest setup (`jest` -> `vitest` globals)
  - web lint/build blockers in bridge-related files
  - mobile Expo web build setup (`export:web`, `react-dom`, `react-native-web`)
- Added resilient tooling wrappers:
  - `scripts/run-go-command.mjs`
  - `scripts/run-pytest-command.mjs`
- Updated backend Go module baseline:
  - `services/backend/go.mod` now uses `encore.dev v1.52.1`
  - refreshed `services/backend/go.sum`

### Batch 4 Completed (Backend Stabilization + Strict Gate)
- Stabilized backend compile/test surface across auth/tenant/rbac/observability + ABDM integration paths.
- Backend verification now passes:
  - `go test ./...` in `services/backend` -> pass
  - Nx backend targets (`backend:lint`, `backend:typecheck`, `backend:test`, `backend:build`) -> pass
- Strict full gate now passes:
  - `npx pnpm@10.6.2 nx run-many -t lint,typecheck,test,build --all` -> pass

## Verification Evidence

- `npx pnpm@10.6.2 nx run web:typecheck` -> pass
- `npx pnpm@10.6.2 nx run web:test` -> pass (`136` tests)
- `npx pnpm@10.6.2 nx run web:lint` -> pass (warnings only)
- `npx pnpm@10.6.2 nx run web:build` -> pass
- `npx pnpm@10.6.2 nx run mobile-staff:test` -> pass (`42` tests)
- `npx pnpm@10.6.2 nx run mobile-staff:build` -> pass
- `npx pnpm@10.6.2 nx run mobile-patient:build` -> pass
- `npx pnpm@10.6.2 nx run ai:test` -> pass (0 tests collected handled as success)
- `npx pnpm@10.6.2 nx run-many -t lint,typecheck,test,build --all` -> pass
- Known non-blocking warnings remain (lint warnings + build/runtime warnings in web/mobile/ai targets).

## Closeout Status (2026-03-02)

### Priority 2 Closeout Completed
1. Published synchronized release notes with strict gate evidence:
   - [`docs/plans/2026-03-01-priority-2-release-notes.md`](/D:/Khanect OMNI/docs/plans/2026-03-01-priority-2-release-notes.md)
2. Opened warning cleanup follow-up tracker for non-blocking warnings:
   - [`docs/plans/2026-03-02-priority-2-warning-cleanup-followup.md`](/D:/Khanect OMNI/docs/plans/2026-03-02-priority-2-warning-cleanup-followup.md)

### Next Implementation Sequence
1. Priority 4 - Mobile offline-first (WatermelonDB).
2. Priority 5 - Database and infrastructure migration.
3. Priority 6 - CI/CD and release engineering.
