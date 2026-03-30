# Master Cleanup Audit

**Generated:** 2026-03-30
**Source tool:** `node scripts/audit-cleanup-candidates.mjs`
**Milestone:** `v3.1 Codebase Simplification`

## Root Findings

1. Root `dev` and `build:web` workflows still route through [scripts/run-web-command.mjs](D:/Khanect%20OMNI/scripts/run-web-command.mjs), which resolves [apps/web](D:/Khanect%20OMNI/apps/web/package.json) through [load-web-env.mjs](D:/Khanect%20OMNI/scripts/lib/load-web-env.mjs).
2. `apps/web-vite` is still shipped and operationally relevant because v3.0 archived it as the migrated web surface and the root workspace exposes dedicated `web-vite` commands.
3. Because of that conflict, the web surface is currently an ambiguity pair: `apps/web` is still root-runtime-backed, while `apps/web-vite` is still shipped/build-backed. Neither is a deletion candidate until the supported web path is proven.
4. Mobile apps, shared packages, and backend services all still show active evidence and should be treated as keep/review surfaces, not dead code, during the baseline audit.

## Root Script Entry Points

| Script | Current Target |
|--------|----------------|
| `dev` | `scripts/run-web-command.mjs dev` |
| `dev:web` | `scripts/run-web-command.mjs dev` |
| `build:web` | `scripts/run-web-command.mjs build` |
| `build:web:deploy` | `scripts/run-web-command.mjs build` after preflight |
| `dev:web-vite:vp` | `apps/web-vite` Vite+ dev |
| `build:web-vite:vp` | `apps/web-vite` Vite+ build |
| `check:web-vite:vp` | `@khanect/web-vite` check |
| `test:web-vite:vp` | `apps/web-vite` Vite+ test |
| `dev:mobile-patient` | `mobile-patient:dev` |
| `dev:mobile-staff` | `mobile-staff:dev` |
| `verify:encore-infra` | backend Encore verification |

## Top-Level Inventory

| Section | Current Role | Evidence Tier | Status | Reason / Dependency | Verification |
|---------|--------------|---------------|--------|---------------------|--------------|
| `apps/web` | Root web wrapper target | `runtime-backed` | `ambiguous` | Root wrappers still resolve this app, but v3.0 says the migrated web surface is `apps/web-vite` | `node scripts/audit-cleanup-candidates.mjs` and verify root web commands before any removal |
| `apps/web-vite` | Migrated web surface | `build-backed` | `supported` | Dedicated root/package scripts and v3.0 shipped artifacts keep it active, even though default root web wrappers do not point here | `pnpm --filter @khanect/web-vite run typecheck` and shipped v3.0 verification paths |
| `apps/mobile-patient` | Patient mobile app | `build-backed` | `supported` | Dedicated root dev script and active Expo package manifest | `pnpm --filter @khanect/mobile-patient run typecheck` |
| `apps/mobile-staff` | Staff mobile app | `build-backed` | `supported` | Dedicated root dev script and active Expo package manifest | `pnpm --filter @khanect/mobile-staff run typecheck` |
| `packages/shared` | Shared cross-surface foundation | `build-backed` | `keep` | Consumed by web and mobile apps | `pnpm --filter @khanect/shared run typecheck` |
| `packages/data-layer` | Shared migrated-stack data foundation | `build-backed` | `keep` | Consumed by `web-vite` and both mobile apps | `pnpm --filter @khanect/data-layer run typecheck` |
| `packages/api-client` | Shared API client contracts | `build-backed` | `keep` | Consumed by web and mobile apps | `pnpm --filter @khanect/api-client run typecheck` |
| `packages/ui` | Migrated web UI package | `build-backed` | `review` | Currently consumed by `web-vite` only; later cleanup should confirm whether overlap with app-local UI is intentional | `rg -n "@khanect/ui" apps packages` |
| `services/backend` | Backend and AI service root | `build-backed` | `protected` | Go module exists and Encore verification remains active; also overlaps with carryover obligations | `cd services/backend && go test ./...` |

## Next Section Reports

- `sections/shared-tooling.md` — created
- `sections/web.md` — created
- `sections/mobile.md` — created
- `sections/backend-agent.md` — created

## Shared and Tooling Highlights

- `package.json:scripts.dev:web` is the first clear duplicate alias candidate because it matches `dev`.
- `package.json:scripts.build:web` remains blocked by the unresolved web-path ambiguity.
- `packages/ui` remains an active package, but it should be reviewed in the dedicated shared/tooling cleanup phase because its current consumer surface is narrow.

## Web Highlights

- [sections/web.md](./sections/web.md) records `apps/web` and `apps/web-vite` as the current web ambiguity pair.
- `scripts/verify-migration.sh` and `scripts/verify-migration.ps1` are the first credible web cleanup candidates once the supported runtime path is proven.
- Hostinger build and start scripts remain blocked because they still point at `apps/web`.

## Mobile Highlights

- [sections/mobile.md](./sections/mobile.md) records both Expo apps as supported surfaces rather than dead-code candidates.
- The patient app's remaining `lucide-react-native` imports are the clearest mobile simplification candidate.
- Legacy mobile API fallback wiring and placeholder patient screens remain review-only until runtime or product intent is confirmed.

## Backend and Agent Highlights

- [sections/backend-agent.md](./sections/backend-agent.md) preserves `services/backend`, ABDM, and LiveKit voice surfaces as protected carryover-sensitive code.
- The AI compatibility layer is the highest-signal backend cleanup review area because it explicitly advertises compatibility-mode behavior.
- Stubbed backend service paths are recorded as review candidates, not deletion approvals.
