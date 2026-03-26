# Phase 26: File-Based Routing - Context

**Gathered:** 2026-03-26
**Status:** Ready for planning

<domain>
## Phase Boundary

Migrate all 42+ page routes from the Next.js app (`apps/web/src/app/`) to TanStack Start file-based routing (`apps/web-vite/app/routes/`). Each route gets its full data layer (server functions, data-layer hooks, loaders) — not stubs. The 525-line Next.js edge middleware is replaced entirely by TanStack-native `beforeLoad` guards and server functions. No patchwork porting of Next.js patterns.

</domain>

<decisions>
## Implementation Decisions

### Architecture: Layered Pathless Layout Routes
- **D-01:** Use TanStack Router's pathless layout routes with `beforeLoad` guards at each layer: `_authenticated.tsx` (session) → `_admin.tsx` / `_provider.tsx` / `_facilities.tsx` / `_fulfillment.tsx` (role check) → leaf routes (data loading).
- **D-02:** `_platform.tsx` is a **separate top-level sibling** to `_authenticated.tsx`, not nested inside it. Super admin has its own isolated auth flow checking `is_super_admin` from JWT.
- **D-03:** `_auth.tsx` remains the public layout group for login/signup (no auth required).

### Auth & Role Guards
- **D-04:** All auth/role gating happens in `beforeLoad` hooks — no edge middleware, no Vite server middleware. Clean break from Next.js middleware pattern.
- **D-05:** JWT refresh handled by Supabase client auto-refresh. No manual token refresh logic needed.
- **D-06:** Header injection (X-Tenant-ID, X-User-ID, X-User-Role) is unnecessary — server functions already get tenant context from `tenantFunctionMiddleware`.
- **D-07:** `tenantFunctionMiddleware` stays as defense-in-depth for server functions called outside route loaders (mutations, event handlers).

### Data Loading
- **D-08:** Route loaders use `queryClient.ensureQueryData(queryOptions)` to prefetch data before render. Components use `useSuspenseQuery` with the same query options from `@khanect/data-layer`.
- **D-09:** `queryClient` is injected into router context via `createRouter({ context: { queryClient } })`.
- **D-10:** **Full data migration per route** — each migrated route also migrates its Supabase queries into server functions + data-layer hooks. No stub loaders.

### Dynamic Routes & Params
- **D-11:** Dynamic route params (`$id`) are validated with Valibot in the route's `params.parse` before the loader runs. Type-safe throughout.
- **D-12:** Dynamic routes: `patients/$id`, `provider/patients/$id`, `hospitals/$id`, `consent/$id`.

### Shared Layouts & Chrome
- **D-13:** Layout components (sidebar, header, breadcrumbs) are **rebuilt from scratch** for TanStack — not ported from Next.js. Use TanStack Router's `Link`, `useRouter`, `useMatch` natively. Opportunity to improve navigation patterns.

### Code Splitting
- **D-14:** Layout routes (`_authenticated`, `_admin`, `_provider`, etc.) are eager-loaded for fast auth checks. Leaf page routes use TanStack Router's `.lazy()` convention for lazy loading.

### Transition UI
- **D-15:** Use TanStack Router's `pendingComponent` on layout routes to show skeleton/shimmer during loader execution. Set `pendingMs: 200` to avoid flash on fast loads.

### Error Boundaries
- **D-16:** Layered `errorComponent` placement: global fallback on `__root.tsx` (SafeMessage pattern), auth-specific on `_authenticated.tsx`, route-specific overrides where data fetch failures need custom recovery.

### Migration Ordering
- **D-17:** Route groups migrated in this order: Auth (4 pages) → Dashboard (13 pages) → Provider (5 pages) → Facilities (6 pages) → Fulfillment (6 pages) → Platform (5 pages) → Root (3 files).

### Claude's Discretion
- Exact file naming for nested role layouts (e.g., `_authenticated._admin.tsx` vs `_authenticated/_admin.tsx`)
- Specific skeleton/shimmer component design for pendingComponent
- Whether to use `notFoundComponent` at route level or rely on global 404
- Query staleTime values per route (balance freshness vs performance)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Existing Next.js Routes (source of truth for what to migrate)
- `apps/web/src/app/` — Full route hierarchy (42 pages, 6 route groups, 2 error boundaries)
- `apps/web/src/middleware/index.ts` — 525-line edge middleware being replaced (reference for auth logic, role maps, header injection)

### TanStack Start Foundation (already built)
- `apps/web-vite/app/routes/__root.tsx` — Root layout with QueryClientProvider
- `apps/web-vite/app/routes/_authenticated.tsx` — Existing auth guard pattern (beforeLoad + server fn)
- `apps/web-vite/app/routes/_auth.tsx` — Public layout group
- `apps/web-vite/app/routes/_auth.login.tsx` — Login page pattern
- `apps/web-vite/app/routes/_authenticated.dashboard.tsx` — Protected page pattern

### Data Layer & Server Functions (Phase 25 patterns to follow)
- `packages/data-layer/src/` — Contracts, hooks, query options, runtime adapters
- `apps/web-vite/app/lib/server-fns/schedule.ts` — Reference server function with tenant middleware
- `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts` — Tenant context middleware + TenantFunctionContext type
- `apps/web-vite/app/lib/server-fns/middleware/audit.ts` — Audit middleware for mutations
- `apps/web-vite/app/lib/server/schedule-data.ts` — Server-only Supabase query helper pattern

### Feature Modules (source code for each route's functionality)
- `apps/web/src/features/` — Feature modules per domain (auth, billing, compliance, dashboard, documents, facilities, fulfillment, patients, provider, schedule, settings, statistics)
- `apps/web/src/features/platform-admin/` — Super admin components and hooks
- `apps/web/src/lib/auth/role-capabilities.ts` — Role-based capability definitions

### Migration Guardrails
- `scripts/check-migrated-stack-validators.mjs` — Anti-regression: no Zod + middleware coverage enforcement

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `@khanect/data-layer` hooks and query options — schedule domain already migrated, pattern to follow for other domains
- `tenantFunctionMiddleware` and `auditMutationMiddleware` — composable server function middleware chain
- `createSupabaseServerClient()` — server-only Supabase client factory
- `getTenantSessionServerFn()` — session resolution server function (proven pattern)
- `createMobileRuntime()` — factory pattern for runtime adapters

### Established Patterns
- **Server function pattern:** `createServerFn({ method }) .middleware([...]) .inputValidator(v.parse) .handler(async ({ context, data }))`
- **Data-layer contract pattern:** Valibot schema → TypeScript type → query options → hook
- **Auth guard pattern:** `beforeLoad` calls server function, throws `redirect({ to: '/login' })` on failure
- **Runtime adapter pattern:** `DataLayerRuntime` interface bridges surface-specific transports

### Integration Points
- `apps/web-vite/app/main.tsx` — Router creation (needs queryClient in context)
- `apps/web-vite/app/routes/__root.tsx` — Global providers, error boundary
- `apps/web-vite/app/routeTree.gen.ts` — Auto-generated route tree (file-based routing)
- `packages/data-layer/src/index.ts` — Barrel export for shared contracts/hooks

</code_context>

<specifics>
## Specific Ideas

- **"Root fix, no patchwork"** — User explicitly wants the TanStack-native idiomatic approach, not a port of Next.js patterns. Every decision should favor what TanStack Router/Start does best.
- **Full data migration per route** — Not stubs. Each route gets its complete data layer as it's migrated. This is more work but results in feature-complete routes.
- **Rebuild layouts from scratch** — New sidebar, header, breadcrumbs purpose-built for TanStack Router. Not copying Next.js layout components.
- **No edge middleware at all** — Complete departure from the 525-line Next.js middleware. beforeLoad + server functions replace everything.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 26-file-based-routing*
*Context gathered: 2026-03-26*
