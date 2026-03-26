# Phase 26: File-Based Routing - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-26
**Phase:** 26-file-based-routing
**Areas discussed:** Architecture, Data loading, Route ordering, Auth middleware replacement, Dynamic routes, Shared layouts, Code splitting, Transition UI

---

## Architecture (Overall Approach)

| Option | Description | Selected |
|--------|-------------|----------|
| Layered beforeLoad guards + route loaders | Pathless layout routes with beforeLoad at each level (auth → role → data). TanStack-native. | ✓ |
| Server function middleware for auth + beforeLoad for roles | Two-layer auth: tenantFunctionMiddleware + beforeLoad. Risk of double-fetch. | |
| Component-level auth with useQuery | Client-side redirect after render. Anti-pattern. | |

**User's choice:** Layered beforeLoad guards + route loaders (Recommended)
**Notes:** User wanted "the best and optimized thing for TanStack" — explicitly rejected patchwork porting of Next.js patterns.

---

## Data Loading Strategy

| Option | Description | Selected |
|--------|-------------|----------|
| Full data migration per route | Each route migrates its complete Supabase queries into server functions + data-layer hooks. Feature-complete. | ✓ |
| Stub loaders, real UI shell | Real layout but placeholder/empty data. Features wired in later phases. | |
| Route files only, no loaders | Route tree and layouts only, no loader logic. | |

**User's choice:** Full data migration per route
**Notes:** User chose the most thorough option despite it being more work.

---

## Platform (Super Admin) Isolation

| Option | Description | Selected |
|--------|-------------|----------|
| Separate top-level layout | _platform.tsx alongside _authenticated.tsx as siblings. Own beforeLoad checking is_super_admin. | ✓ |
| Nest inside _authenticated | _authenticated/_platform.tsx — super admin as another role. | |

**User's choice:** Separate top-level layout (Recommended)

---

## Migration Ordering

| Option | Description | Selected |
|--------|-------------|----------|
| Auth → Dashboard → Provider → rest | Simplest first, core experience second, most-used role third. | ✓ |
| Auth → Platform → Dashboard → rest | Super admin first (isolated, fewer routes). | |
| All groups in parallel plans | Faster but more merge risk. | |

**User's choice:** Auth → Dashboard → Provider → rest (Recommended)

---

## Auth Middleware Replacement

| Option | Description | Selected |
|--------|-------------|----------|
| Replace with beforeLoad + server fns | JWT refresh via Supabase auto-refresh. Role gating in beforeLoad. No header injection needed. Clean break. | ✓ |
| Port essential parts to Vite middleware | Replicate token refresh and header injection in Vite server middleware. | |
| Hybrid — beforeLoad for guards, Vite middleware for headers | Split auth checks and request-level concerns. | |

**User's choice:** Replace with beforeLoad + server fns (Recommended)

---

## Dynamic Route Params

| Option | Description | Selected |
|--------|-------------|----------|
| Validate params in route with Valibot | params.parse with Valibot validates $id is UUID before loader. Type-safe throughout. | ✓ |
| Validate in loader/server fn only | Route accepts any string, server function validates. | |
| No validation | Trust the URL. | |

**User's choice:** Validate params in route with Valibot (Recommended)

---

## Shared Layouts & Chrome

| Option | Description | Selected |
|--------|-------------|----------|
| Rebuild from scratch | New layout components purpose-built for TanStack Router. | ✓ |
| Port & adapt existing components | Copy from Next.js, adapt imports. | |
| Minimal shell, build out later | Basic skeleton, polish in UI phase. | |

**User's choice:** Rebuild from scratch
**Notes:** User sees this as opportunity to do it right.

---

## Code Splitting

| Option | Description | Selected |
|--------|-------------|----------|
| Lazy-load all leaf routes | Layout routes eager-loaded, leaf pages use .lazy(). Best balance. | ✓ |
| Eager-load everything | All in main bundle. Simpler. | |
| Aggressive splitting | Lazy-load layouts AND leaves. | |

**User's choice:** Lazy-load all leaf routes (Recommended)

---

## Transition UI

| Option | Description | Selected |
|--------|-------------|----------|
| pendingComponent with skeleton | Skeleton/shimmer on layout routes. pendingMs: 200 to avoid flash. | ✓ |
| NProgress-style top bar | Thin progress bar. Less work. | |
| Claude's discretion | Let implementation decide. | |

**User's choice:** pendingComponent with skeleton (Recommended)

---

## Claude's Discretion

- Exact file naming for nested role layouts
- Specific skeleton/shimmer component design
- notFoundComponent placement strategy
- Query staleTime values per route

## Deferred Ideas

None — discussion stayed within phase scope.
