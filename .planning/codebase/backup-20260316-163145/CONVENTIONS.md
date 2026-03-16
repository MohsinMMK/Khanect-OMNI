# Coding Conventions

**Analysis Date:** 2026-03-14

## Repository-Level Conventions

- Package manager is **pnpm**. Do not introduce Bun usage in this repo.
- Task orchestration uses **Nx** where possible.
- Major work is expected to keep `.planning/*` and `CLAUDE.md` aligned with reality.
- Conventional commits with scope are the established standard.

## Naming and Structure

- Components and types: PascalCase
- Functions and variables: camelCase
- Constants: UPPER_SNAKE_CASE
- Files:
  - feature/component files typically use kebab-case or framework-native route naming
  - React component exports remain PascalCase
- Feature code belongs in `apps/web/src/features/*`, not in generic dumping-ground folders

## Web App Conventions

- Dashboard/layout pages are expected to use `UniversalLayout` patterns.
- Spacing should use the 16px layout standard and `gap-*`, not ad hoc spacing stacks.
- Design values should come from semantic tokens and Tailwind/util classes, not hardcoded hex or random numeric CSS.
- Shared UI primitives belong in `apps/web/src/components/ui/`.
- Icon usage should follow the project wrapper conventions rather than importing arbitrary icon libraries in feature code when a wrapper exists.
- Base UI + shadcn composition is the preferred primitive strategy.

## Service Boundary Conventions

- Business logic should not live in route handlers or UI components.
- tRPC routers should validate, authorize, and dispatch; they should not become domain-logic containers.
- `apps/web/src/lib/*` is the cross-cutting service layer for the web/BFF runtime.
- Shared API contracts should come from `@khanect/api-client` and `@khanect/shared` where possible.

## Type Safety Conventions

- Zod is the standard boundary validation mechanism in TypeScript.
- Shared contract types are expected across web/mobile boundaries.
- Strict typing is preferred over loose `any`-style escape hatches.
- Route typing in the web app needs to stay aligned with current Next-generated contract expectations.

## Go Conventions

- Exported symbols: PascalCase
- Constructors: `New*`
- Errors: explicit, safe, and not leaked raw to clients
- Tests: co-located `*_test.go`, often table-driven
- Service ownership is directory-based and migration-based

## Security and Isolation Rules

- Never bypass tenant isolation.
- Never expose internal stack traces or raw infrastructure errors to clients.
- Never commit secrets or `.env` values.
- JWT validation and authorization checks are mandatory on protected paths.
- OpenFGA model changes should remain repo-owned and traceable through config and docs.

## Tooling and Verification Conventions

Current practical verification flow:

```bash
pnpm --filter @khanect/web run lint
pnpm --filter @khanect/web exec next typegen
pnpm --filter @khanect/web run typecheck
pnpm --filter @khanect/web exec vitest run
pnpm --filter @khanect/web run build
```

Notes:

- `next typegen` is effectively required before web typecheck when `.next/types` is stale or missing.
- `pnpm nx run-many -t lint,typecheck,test,build --all` is the intended global gate, but local/sandbox environments may fail on child-process spawning before code quality is actually evaluated.

## Source Control Hygiene

- `pnpm-lock.yaml` is the tracked lockfile.
- `bun.lock` is intentionally ignored.
- `packages/*/dist/` is ignored because builds are reproducible in CI.
- Encore-generated artifacts and local tooling clutter are intentionally ignored.
- Do not revert unrelated user changes in a dirty workspace.

## Documentation Hygiene

- `CLAUDE.md` is the most current human-readable operating guide.
- `.planning/codebase/*` should be refreshed after meaningful architecture changes.
- Security and rollout guidance belongs in `docs/security/`, not only in chat context.
