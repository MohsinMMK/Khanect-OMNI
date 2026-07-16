# Data Fetching

TanStack Start server functions, route loaders, and data-fetching patterns used in `apps/web-vite`.

## Verified Against

- `apps/web-vite/app/lib/server-fns/` (all server functions, including `placeholders.ts`)
- `apps/web-vite/app/lib/server-fns/middleware/` (JWT interceptor, tenant context, authorization, audit)
- `apps/web-vite/app/routes/_authenticated._provider.$category.$feature.tsx` (loader pattern)
- `apps/web-vite/app/routes/_authenticated._provider.$category.$feature.lazy.tsx` (code-split component + `useLoaderData`)
- `apps/web-vite/app/lib/data-layer/runtime.ts` (runtime adapter that wraps server functions)
- `apps/web-vite/app/start.ts` (global CSRF middleware)

## Table of Contents

1. [Server Functions](#server-functions)
2. [Query Hooks via Data Layer](#query-hooks-via-data-layer)
3. [Loaders & `useLoaderData`](#loaders--useloaderdata)
4. [`notFound()` & `notFoundComponent`](#notfound--notfoundcomponent)
5. [Code-Split Routes (`.lazy.tsx`)](#code-split-routes-lazytsx)
6. [Server-Only Static Data](#server-only-static-data)
7. [Current Status](#current-status)
8. [Practical Rules](#practical-rules)

---

## Server Functions

Server functions are defined with `createServerFn()` from `@tanstack/react-start` and live in `app/lib/server-fns/`. They can be called from client or server; on the client they RPC to the server, on the server they execute directly.

```ts
// apps/web-vite/app/lib/server-fns/placeholders.ts
export const listProviderPlaceholdersServerFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<Record<string, ProviderPlaceholderRoute>> => {
    return PROVIDER_PLACEHOLDER_CATALOG;
  },
);
```

For routes that need auth, compose with the standard middleware chain (see [`docs/10-system/auth-and-security.md`](../10-system/auth-and-security.md)):

```ts
createServerFn({ method: "GET" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .handler(async ({ context }) => { /* context.userId, context.tenantId, ... */ });
```

Official: <https://tanstack.com/start/latest/docs/framework/react/guide/server-functions>.

### Global Middleware (CSRF)

Defining a custom `src/start.ts` suppresses the default CSRF auto-install, so we wire it explicitly:

```ts
// apps/web-vite/app/start.ts
import { createCsrfMiddleware, createStart } from "@tanstack/react-start";

export const startInstance = createStart(() => {
  return {
    requestMiddleware: [
      createCsrfMiddleware({
        filter: (ctx) => ctx.handlerType === "serverFn",
      }),
    ],
  };
});
```

The `serverFn` filter scopes CSRF protection to RPC server-function calls, not arbitrary server routes. All `createServerFn(...)` calls automatically inherit the CSRF check; no per-function wiring needed.

Official: <https://tanstack.com/start/latest/docs/framework/react/guide/middleware#csrf-middleware>.

---

## Query Hooks via Data Layer

For component-local reads with caching, refetch, and suspense, the project uses `@khanect/data-layer` hooks on top of TanStack Query. They wrap a runtime adapter that itself wraps each server function. This is the dominant data-fetching pattern in the repo — most screen reads go through this path, not through a route `loader`.

Three layers, consumed top-down:

1. **Query hooks** (`@khanect/data-layer` package) — React hook layer (`useFooQuery(runtime)`). Provides TanStack Query semantics.
2. **Runtime adapter** (`apps/web-vite/app/lib/data-layer/runtime.ts`) — surface-specific implementation of the shared `DataLayerRuntime` interface. Each method wraps exactly one server function.
3. **Server functions** (`apps/web-vite/app/lib/server-fns/`) — RPC endpoints (covered in the previous section).

The runtime adapter is the bridge between surface-agnostic hooks and the surface-specific `createServerFn` API. Its JSDoc says it best:

```ts
// apps/web-vite/app/lib/data-layer/runtime.ts
/**
 * Web runtime adapter for `@khanect/data-layer`.
 *
 * Implements `DataLayerRuntime` by delegating to TanStack Start server
 * functions defined in `../server-fns/`. This keeps the shared hooks in
 * `@khanect/data-layer` completely surface-agnostic; only this file knows
 * about Start's `createServerFn` API.
 */
export function createWebRuntime(): DataLayerRuntime {
  return {
    tenant: {
      async getSession(): Promise<TenantSession | null> {
        const { getBrowserTenantSession } = await import("../auth/browser-session");
        return getBrowserTenantSession();
      },
    },
    schedule: { /* ~30 namespaced methods, one per server fn */ },
    patients: { /* ... */ },
    // ...
  };
}
```

Each method body is a thin wrapper: `return someServerFn({ data: input })`. Some methods also transform the response into the shared data-layer contract — e.g. `schedule.listWindow` maps the server-local `ScheduleEventItem` to the portable `ScheduleEvent` shape so consumers don't see server-internal fields.

Hooks consume the runtime like this (from the runtime's own JSDoc example):

```tsx
const runtime = createWebRuntime()
const { data: session } = useTenantSessionQuery(runtime)
```

The same pattern applies to every domain: `usePatients`, `useAppointments`, `useAlerts`, etc. Hooks deliver standard TanStack Query behavior — caching, refetch, suspense, error boundaries — without callers knowing about server functions or RPC.

### When to use which consumer

| Use case | Pattern |
|---|---|
| Component-local read (caching, refetch) | `@khanect/data-layer` hook via `createWebRuntime()` |
| Route-level data (must be available before the route renders) | `loader` + `useLoaderData()` (next section) |
| One-off server action or mutation | `createServerFn` called directly, or a runtime method that wraps it |

The `DataLayerRuntime` type is exported from `@khanect/data-layer` and shared across web and mobile. The web implementation lives in `apps/web-vite/app/lib/data-layer/runtime.ts`; a mobile implementation would be a sibling file in `apps/mobile-patient/` or `apps/mobile-staff/`. The interface boundary is what makes the hook layer portable: hooks depend on `DataLayerRuntime`, not on any specific surface.

Official: <https://tanstack.com/start/latest/docs/framework/react/guide/external-data-loading>.

---

## Loaders & `useLoaderData`

Loaders are the canonical place for route data. They run after `beforeLoad`, can access URL params, and their return value is consumed by the component via `Route.useLoaderData()`.

```ts
// apps/web-vite/app/routes/_authenticated._provider.$category.$feature.tsx
export const Route = createFileRoute("/_authenticated/_provider/$category/$feature")({
  loader: async ({ params }) => {
    const catalog = await listProviderPlaceholdersServerFn();
    const entry = catalog[`${params.category}/${params.feature}`];
    if (!entry) throw notFound();
    return entry;
  },
});
```

Component (in the `.lazy.tsx` sibling):

```ts
// apps/web-vite/app/routes/_authenticated._provider.$category.$feature.lazy.tsx
function ProviderPlaceholderRoutePage() {
  const entry = Route.useLoaderData();
  // entry is typed as ProviderPlaceholderRoute
  return <PageSurface><PageHeader title={entry.title} description={entry.description} /></PageSurface>;
}
```

Use `loaderDeps` to declare which params should re-trigger the loader when they change. Use `getRouteApi(path)` to access the same hook from a deeper component (preferred over importing `Route` to avoid circular deps).

Official: <https://tanstack.com/router/latest/docs/guide/data-loading>.

---

## `notFound()` & `notFoundComponent`

Throw `notFound()` from a `loader` (or `beforeLoad`) to signal a missing resource. The router looks up the nearest `notFoundComponent` in the parent chain and renders it.

```ts
// apps/web-vite/app/routes/_authenticated._provider.$category.$feature.tsx
import { createFileRoute, notFound } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/_provider/$category/$feature")({
  loader: async ({ params }) => {
    const catalog = await listProviderPlaceholdersServerFn();
    const entry = catalog[`${params.category}/${params.feature}`];
    if (!entry) throw notFound();
    return entry;
  },
  notFoundComponent: ComingSoonPlaceholder,
});
```

Pathless layouts (`_authenticated`, `_platform`) can wire a `notFoundComponent` to catch all unmatched child paths in one place:

```ts
// apps/web-vite/app/routes/_authenticated.tsx
import { NotFoundComponent } from "../components/shell/error-components";

export const Route = createFileRoute("/_authenticated")({
  // ...
  notFoundComponent: NotFoundComponent,
});
```

| Pattern | Behavior |
|---|---|
| Specific route has `notFoundComponent` | That component renders for `throw notFound()` from that route or its children |
| Parent pathless layout has `notFoundComponent` | Catches not-founds for any unmatched child path within the layout |
| No `notFoundComponent` in the chain | Router falls back to the root route's default |

Official: <https://tanstack.com/router/latest/docs/guide/not-found-errors>.

---

## Code-Split Routes (`.lazy.tsx`)

Split `component` into a `.lazy.tsx` sibling file; keep `loader`, `notFoundComponent`, and guards in the non-lazy file. The bundler auto-splits the lazy file into a separate chunk.

The non-lazy file holds critical config:

```ts
// apps/web-vite/app/routes/_authenticated._provider.$category.$feature.tsx
export const Route = createFileRoute("/_authenticated/_provider/$category/$feature")({
  loader: async ({ params }) => { /* ... */ },
  notFoundComponent: ComingSoonPlaceholder,
});
```

The lazy sibling holds the component (and any pure render helpers like `humanizeSegment`):

```ts
// apps/web-vite/app/routes/_authenticated._provider.$category.$feature.lazy.tsx
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

function humanizeSegment(value: string) {
  return value
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function ProviderPlaceholderRoutePage() {
  const { category, feature } = Route.useParams();
  const entry = Route.useLoaderData();
  const title = entry?.title ?? humanizeSegment(feature);
  const description = entry?.description ?? `${humanizeSegment(category)} module.`;

  return (
    <PageSurface>
      <PageHeader title={title} description={description} />
    </PageSurface>
  );
}

export const Route = createLazyFileRoute("/_authenticated/_provider/$category/$feature")({
  component: ProviderPlaceholderRoutePage,
});
```

`Route.useParams()` and `Route.useLoaderData()` are typed automatically by `createLazyFileRoute` from the path string. The `.lazy.tsx` file can import types and server-side data from the non-lazy sibling — the non-lazy file is in the main bundle, the lazy file is fetched on first navigation.

Official: <https://tanstack.com/router/latest/docs/framework/react/guide/code-splitting>.

---

## Server-Only Static Data

Static config and reference data should live in a server function so it never ships in the client bundle. The pattern:

1. Define the data constant and a `createServerFn` handler in `app/lib/server-fns/`.
2. The constant is module-scoped in a server-only file (never imported into a client component).
3. The route's `loader` calls the server function; the client receives the data via RPC.

```ts
// apps/web-vite/app/lib/server-fns/placeholders.ts
const PROVIDER_PLACEHOLDER_CATALOG: Record<string, ProviderPlaceholderRoute> = {
  // ~600 entries — never reaches the client bundle
};

export const listProviderPlaceholdersServerFn = createServerFn({ method: "GET" }).handler(
  async () => PROVIDER_PLACEHOLDER_CATALOG,
);
```

This is the canonical way to expose static config to a loader. To swap the source of truth (DB, CMS, config service) later, replace the handler body — the loader contract stays stable.

Official: <https://tanstack.com/start/latest/docs/framework/react/guide/loaders>.

---

## Current Status

- **Canonical example**: the `_authenticated._provider.$category.$feature` placeholder route is the reference implementation of `loader` + `useLoaderData` + `notFound()` + `notFoundComponent` + `.lazy.tsx` + server-only catalog, all wired per official docs.
- Live screen data flow is primarily **TanStack Start server functions + TanStack Query**.
- Server functions in `app/lib/server-fns/` are the default production data path.
- Route and shell ownership belong in the design map ([`README.md`](./README.md)) and root `AGENTS.md`, not here.

---

## Practical Rules

- **Server functions for any non-trivial data fetch** — direct `fetch()` from components is an anti-pattern; route data belongs in a `loader`, mutations belong in a server function.
- **Throw `notFound()` for "not in catalog"** — never render a placeholder component for an unknown route; let the router's `notFoundComponent` handle it.
- **Pathless layouts catch not-founds broadly** — wire `notFoundComponent` once on `_authenticated` and `_platform`; child routes override only when they need a custom 404 UI.
- **Static data stays server-side** — define reference data in a `server-fns/*.ts` file with a `createServerFn` handler. Never `import` the constant into a client component.
- **Use `loaderDeps` for params that should re-trigger the loader** — without it, a param change won't refetch.

---

## Related Docs

- [`docs/10-system/auth-and-security.md`](../10-system/auth-and-security.md) — server-function auth middleware, JWT interceptor, `isRedirect` for guards
- [`docs/20-design/README.md`](./README.md) — frontend patterns and reference maps
- [`AGENTS.md` Design System](../../AGENTS.md) — UI component patterns
