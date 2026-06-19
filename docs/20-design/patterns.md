# Frontend Patterns

> Route and feature inventories moved to **graphify** — see [`../graphify-navigation.md`](../graphify-navigation.md).  
> Canonical data-fetching guide: [`data-fetching.md`](./data-fetching.md).

## What Lives Here

| Topic | Doc |
|-------|-----|
| Server functions + loaders | [`data-fetching.md`](./data-fetching.md) |
| Runtime config | Configuration notes below |
| Feature flags | Local utilities in `app/lib/config/` |
| i18n | Maturity notes below |

## Configuration

Verified against `apps/web-vite/app/lib/config/runtime.ts`, `route-access.ts`, `runtime-shared.ts`.

- Shared config objects and env-backed defaults live under `app/lib/config/`
- Route access matrix: `route-access.ts`
- If config helpers exist but are not widely adopted, document as **limited adoption** — not platform law

## Feature Flags

Verified against `apps/web-vite/app/lib/config/` feature-flag utilities.

- Local feature-flag helpers exist; not all flags are production-enforced
- Prefer explicit env or server-side gates for security-sensitive behavior

## i18n

- Runtime language helpers exist; full i18n is not complete across all surfaces
- New UI should use semantic strings and avoid hardcoded copy in shared components where extraction is planned

## Data Fetching (Summary)

The live web app uses **TanStack Start server functions + `@khanect/data-layer` hooks**.

| Layer | Location |
|-------|----------|
| Server functions | `apps/web-vite/app/lib/server-fns/` |
| Data-layer adapter | `apps/web-vite/app/lib/data-layer/runtime.ts` |
| Shared hooks | `packages/data-layer/` |

**Rules:**

- Protected server functions: `jwtInterceptorMiddleware` first, then `tenantFunctionMiddleware`
- UI components consume `@khanect/data-layer` hooks via `createWebRuntime()` — not raw `*-data.ts`
- For route→server-fn mapping, use `graphify query "server function patients list"`

## TanStack Router Conventions

- File-based routes under `apps/web-vite/app/routes/`
- Pathless layouts: `_authenticated`, `_admin`, `_provider`, etc.
- `.lazy.tsx` for code-split route components
- Loaders + `notFound()` pattern per `docs/20-design/data-fetching.md`

## Authority Order

1. Live code in `apps/web-vite/`
2. **Graphify** for file relationships and inventories
3. UX contracts in `docs/20-design/screen-*.md`
4. Normative rules in this folder + `index.md`
5. Archived prose in `docs/_archive/`