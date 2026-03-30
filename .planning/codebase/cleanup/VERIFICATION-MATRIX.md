# Cleanup Verification Matrix

This matrix converts the Phase 37 audit into explicit guardrails for Phases 38-42. Every cleanup phase should verify the supported path before and after removal, preserve protected surfaces until replacement proof exists, and roll back immediately if a deletion breaks the claimed source of truth.

## Phase 38: Shared Packages and Tooling Cleanup

**Required automated verification commands**

- `node scripts/audit-cleanup-candidates.mjs --json`
- `pnpm --filter @khanect/shared run typecheck`
- `pnpm --filter @khanect/data-layer run typecheck`
- `pnpm --filter @khanect/api-client run typecheck`
- `pnpm --filter @khanect/web-vite run check`
- `rg -n "\"dev:web\"|\"build:web\"|\"dev:web-vite:vp\"|\"build:web-vite:vp\"" package.json`

**Protected surfaces**

- `pnpm-workspace.yaml`
- `packages/shared`
- `packages/data-layer`
- `packages/api-client`
- Root Vitest and workspace test wiring

**Ambiguity blockers**

- `build:web` still routes through the unresolved `apps/web` wrapper path
- `dev:web` is only removable once root workflow expectations are reconfirmed
- `packages/ui` remains review-only until Phase 39 proves whether its narrow `web-vite` surface is intentional

**Rollback expectation**

- Revert the script or package cleanup commit if root workspace checks, shared package typechecks, or migrated web validation fail after removal

## Phase 39: Web Surface Cleanup

**Required automated verification commands**

- `node scripts/audit-cleanup-candidates.mjs`
- `pnpm --filter @khanect/web-vite run check`
- `pnpm --filter @khanect/web-vite run test:run`
- `pnpm --filter @khanect/web run typecheck`
- `node scripts/preflight-web-runtime.mjs --mode=verify`
- `rg -n "apps/web|apps/web-vite|verify-migration|Hostinger|run-web-command" scripts apps/web apps/web-vite`

**Protected surfaces**

- The currently supported web runtime path once it is proven
- Hostinger build and start scripts until their replacement path is verified
- Root `dev` and `build:web` workflows until they are retargeted and passing

**Ambiguity blockers**

- `apps/web` versus `apps/web-vite` is still unresolved in Phase 37
- `scripts/run-web-command.mjs` and `load-web-env.mjs` still preserve `apps/web`
- `verify-migration` scripts are candidate-only until the supported web path is no longer ambiguous

**Rollback expectation**

- Restore the removed web files or wrappers immediately if root runtime verification, deployed-surface checks, or migrated web tests fail

## Phase 40: Mobile Surface Cleanup

**Required automated verification commands**

- `pnpm --filter @khanect/shared run build`
- `pnpm --filter @khanect/mobile-patient run typecheck`
- `pnpm --filter @khanect/mobile-patient exec vitest run`
- `pnpm --filter @khanect/mobile-staff run typecheck`
- `pnpm --filter @khanect/mobile-staff exec vitest run`
- `rg -n "lucide-react-native|legacyMobileApiUrl|EXPO_PUBLIC_API_URL|placeholder|TODO" apps/mobile-patient/src apps/mobile-staff/src`

**Protected surfaces**

- Expo Router entrypoints for both apps
- Shared mobile UI and navigation contracts in `@khanect/shared`
- App-local data-layer runtime adapters until a simpler supported replacement is proven

**Ambiguity blockers**

- Legacy API URL fallback may still be needed for existing mobile runtime configs
- Placeholder patient care and voice surfaces require product intent confirmation before deletion
- Icon cleanup must preserve the Phase 35 and Phase 36 shared navigation and persona contracts

**Rollback expectation**

- Revert the cleanup commit if either mobile app loses type safety, test coverage, or shared-shell behavior after simplification

## Phase 41: Backend and Agent Cleanup

**Required automated verification commands**

- `cd services/backend && go test ./...`
- `node scripts/verify-encore-infra.cjs`
- `rg -n "compat|stub|placeholder|LiveKit|ABDM|OpenFGA" services/backend services/backend/agent`
- `rg -n "ABDM|LiveKit|OpenFGA" docs/operations docs/security docs/auth`

**Protected surfaces**

- `services/backend/abdm`
- LiveKit voice gateway files under `services/backend/agent`
- Auth and authorization carryover surfaces tied to OpenFGA and rollout docs

**Ambiguity blockers**

- LiveKit remains undeployed but intentionally retained
- ABDM callback verification is still a carryover dependency
- Compatibility-mode agent code cannot be removed until the fully wired runtime proves equivalent coverage

**Rollback expectation**

- Restore removed handlers, adapters, or docs immediately if Go tests fail or the remaining runtime path can no longer support carryover features

## Phase 42: Final Simplification Pass and Closeout

**Required automated verification commands**

- `node scripts/audit-cleanup-candidates.mjs --json`
- `pnpm nx run-many -t "lint,typecheck,test,build" --all --exclude=backend`
- `cd services/backend && go test ./...`
- `pnpm run preflight:release`

**Protected surfaces**

- Every path still marked `supported`, `keep`, or `protected` in the cleanup audit
- Archived milestone evidence and carryover documentation needed for ongoing operations

**Ambiguity blockers**

- No ambiguity or blocked rows should be silently deleted in the final pass
- If `apps/web` versus `apps/web-vite` is still unresolved by then, final closeout must record that explicitly instead of force-resolving it through deletion

**Rollback expectation**

- Roll back the final cleanup wave if integrated verification fails, then re-scope to the specific section that caused regression rather than continuing broad deletion
