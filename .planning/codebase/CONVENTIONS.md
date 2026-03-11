# Coding Conventions

**Analysis Date:** 2026-03-11

## Repository-Level Conventions

- **Package manager:** pnpm workspaces (`apps/*`, `packages/*`)
- **Task runner:** Nx with `project.json` per workspace
- **Strict gate:** `pnpm nx run-many -t lint,typecheck,test,build --all`
- Keep docs and status files updated with each major batch, especially `CLAUDE.md` and `.planning/codebase/*`.

## TypeScript and React

- **Components:** PascalCase files
- **Utilities/hooks:** camelCase
- **Constants:** UPPER_SNAKE_CASE
- **Formatting:** 2 spaces, single quotes, Prettier via ESLint
- Prefer shared contracts from `@khanect/api-client` and `@khanect/shared`.
- On Next.js app routes, follow current generated route contracts for `params` and `searchParams` rather than loosely typed custom page props.

## Web UI Conventions

- Shared primitives belong in `apps/web/src/components/ui/` and should wrap Base UI rather than expose raw primitive APIs in feature code.
- Web icon imports should come from `@/components/icons/phosphor`, not direct feature-level `lucide-react` imports.
- Design-system defaults in `apps/web/components.json` are `base-nova`, neutral base color, CSS variables enabled, and `phosphor` icons.
- Runtime color themes currently exposed by `useColorTheme` are `emerald`, `sky`, and `teal`.
- Component code should use semantic tokens and local utility classes from `globals.css`, not ad hoc hex, rgb, or `shadow-black/*` literals.
- Migration guardrails live in `apps/web/src/test/icon-migration.test.ts` and `apps/web/src/components/ui/color-migration-scope.test.ts`.

## API Conventions

- **App traffic:** `/api/trpc`
- **AI compatibility traffic:** `/api/ai/*` from the Go agent service
- **Input validation:** Zod at TypeScript boundaries, typed request/response structs in Go
- **Service modules:** Business logic stays out of tRPC routers and UI components
- **Feature modules:** `apps/web/src/features/` organizes UI by domain (auth, billing, dashboard, documents, facilities, fulfillment, patients, provider, schedule, settings, statistics)
- **Error handling:** `apps/web/src/lib/errors/` provides SafeMessage pattern, error boundaries, correlation IDs, and retry utilities

## Go Conventions

- **Exported:** PascalCase
- **Unexported:** camelCase
- **Constructors:** `New*` pattern
- **Errors:** explicit error values or typed errors with safe client messages
- **Tests:** table-driven where useful, co-located `*_test.go`
- **Routing:** Encore annotations such as `//encore:api method=POST path=/resource auth`
- **Middleware chain:** Auth -> Tenant -> RBAC -> Handler

## Source Control Hygiene

- **Build outputs:** `packages/*/dist/` is gitignored — Nx rebuilds them in the pipeline.
- **Lockfiles:** Only `pnpm-lock.yaml` is tracked. `bun.lock` is gitignored.
- **Generated files:** Encore-generated files (`encore.gen.go`, `.encore/`) are gitignored.
- **Local tooling:** `.pnpm-store/`, `.python-version`, `.npmrc`, `debug.log`, and temp files are gitignored.
- **Commits:** Conventional commits (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`) with scope.

## Security and Tenant Boundaries

- Never bypass tenant isolation.
- Never expose internal error details to clients.
- Never commit secrets.
- Never skip JWT validation on protected routes.
