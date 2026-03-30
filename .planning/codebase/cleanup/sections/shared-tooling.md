# Shared and Tooling Inventory

This section records the current role, evidence tier, status, reason, and verification command for shared packages and repeated workspace tooling. A `candidate` or `review` row does not mean "delete now" — it means the later cleanup phase has concrete evidence to confirm or reject.

| Path or Group | Current Role | Evidence Tier | Status | Reason / Dependency | Verification |
|---------------|--------------|---------------|--------|---------------------|--------------|
| `package.json:scripts.dev` | Primary root web dev entrypoint | `runtime-backed` | `keep` | Root web workflows still rely on it while the supported web path remains ambiguous | `rg -n "\"dev\":" package.json` |
| `package.json:scripts.dev:web` | Duplicate alias of `dev` | `runtime-backed` | `candidate` | Currently points to the same command as `dev`; likely removable only after the supported web entrypoint is finalized | `node -e "const s=require('./package.json').scripts; process.exit(s.dev===s['dev:web']?0:1)"` |
| `package.json:scripts.build:web` | Root web build entrypoint | `runtime-backed` | `blocked` | Still targets the legacy wrapper path, so it cannot be simplified until the web ambiguity is resolved | `rg -n "\"build:web\"" package.json scripts/run-web-command.mjs scripts/lib/load-web-env.mjs` |
| `package.json:scripts.dev:web-vite:vp` | Alternate migrated web dev entrypoint | `build-backed` | `review` | Active and likely valid, but its relationship to the root `dev` path is unresolved | `rg -n "\"dev:web-vite:vp\"" package.json` |
| `package.json:scripts.build:web-vite:vp` | Alternate migrated web build entrypoint | `build-backed` | `review` | Active and likely valid, but root build routing does not use it by default | `rg -n "\"build:web-vite:vp\"" package.json` |
| `package.json:scripts.check:web-vite:vp` | Migrated web verification entrypoint | `build-backed` | `keep` | Still required for the shipped web-vite surface | `rg -n "\"check:web-vite:vp\"" package.json` |
| `package.json:scripts.test:web-vite:vp` | Migrated web test entrypoint | `build-backed` | `keep` | Still required for the shipped web-vite surface | `rg -n "\"test:web-vite:vp\"" package.json` |
| `pnpm-workspace.yaml` | Workspace package boundary | `build-backed` | `keep` | Defines the monorepo package scope used by all workspace tooling | `rg -n "apps/\\*|packages/\\*" pnpm-workspace.yaml` |
| `packages/shared` | Shared cross-surface utilities and mobile foundations | `build-backed` | `keep` | Consumed by web and mobile apps; not a dead-code candidate at package level | `pnpm --filter @khanect/shared run typecheck` |
| `packages/data-layer` | Shared migrated-stack data contract layer | `build-backed` | `keep` | Consumed by web-vite and both mobile apps; package-level removal would break shipped flows | `pnpm --filter @khanect/data-layer run typecheck` |
| `packages/api-client` | Shared API client contracts | `build-backed` | `keep` | Still referenced by web and mobile apps | `pnpm --filter @khanect/api-client run typecheck` |
| `packages/ui` | Shared UI package for migrated web surface | `build-backed` | `review` | Currently consumed by `web-vite` only; later cleanup should confirm whether overlap with app-local UI is intentional or duplicate | `rg -n "@khanect/ui" apps packages` |
| `vitest.config.ts` | Root test runner configuration | `build-backed` | `keep` | Still anchors root Vitest workflows used across packages | `Test-Path vitest.config.ts` |

## Section Highlights

- First likely cleanup candidate: `dev:web`, because it duplicates `dev` exactly today.
- First blocked tooling surface: `build:web`, because it still routes through the unresolved root web wrapper.
- Highest-signal review package: `packages/ui`, because it is active but currently consumed by the migrated web surface only.
