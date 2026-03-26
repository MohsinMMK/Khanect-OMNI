# Phase 26: File-Based Routing — Research

**Researched:** 2026-03-26
**Status:** Complete

## 1. Current State Analysis

### Next.js Routes (Source — 40 pages)

| Route Group | Pages | Layout | Role Access |
|-------------|-------|--------|-------------|
| `(auth)` | 3 (login, signup, consent/[id]) | Auth split-panel layout | Public |
| `(dashboard)` | 13 (dashboard, patients, patients/[id], patients/new, schedule, billing, compliance, documents, analytics, settings, staff, statistics, ai-assistant, api-docs) | UniversalLayout persona="admin" | admin, provider, staff |
| `(provider)` | 5 (provider, provider/patients, provider/patients/[id], provider/schedule, provider/settings) | UniversalLayout persona="provider" | provider, admin |
| `(facilities)` | 6 (facilities, facilities/alerts, facilities/history, facilities/map, facilities/schedule, facilities/settings) | UniversalLayout persona="facilities" | staff, admin |
| `(fulfillment)` | 6 (fulfillment, fulfillment/schedule, fulfillment/settings, alerts, inventory, queue) | UniversalLayout persona="fulfillment" | staff, admin, provider |
| `(platform)` | 5 (platform, platform/hospitals, platform/hospitals/[id], platform/settings, platform/users) | PlatformSidebar (separate layout) | super_admin |
| Root | 1 (/) | Root layout | Public |
| **Total** | **39** actual pages (+ error boundaries, not-found) | | |

### Existing TanStack Start Foundation (Phase 24-25)

Already built:
- `__root.tsx` — QueryClientProvider, HeadContent, devtools
- `_authenticated.tsx` — `beforeLoad` → `getTenantSessionServerFn()` → redirect to /login
- `_auth.tsx` + `_auth.login.tsx` — Public auth layout
- `_authenticated.dashboard.tsx` — Dashboard with data-layer hooks
- `index.tsx` — Landing/redirect

Server functions:
- `lib/server-fns/tenant.ts` — `getTenantSessionServerFn` (session resolver)
- `lib/server-fns/schedule.ts` — Schedule data with `tenantFunctionMiddleware`
- `lib/server-fns/middleware/tenant-context.ts` — Shared tenant middleware
- `lib/server-fns/middleware/audit.ts` — Audit middleware for mutations
- `lib/server/schedule-data.ts` — Server-only Supabase query helper

### Edge Middleware Being Replaced (524 lines)

The Next.js middleware handles:
1. **Public route bypass** — static list of public routes/paths
2. **JWT parsing** — Manual base64 decode (no verification)
3. **Role extraction** — `app_metadata.is_super_admin` → `super_admin`, or `app_metadata.role`
4. **Route-role mapping** — `ROLE_PROTECTED_ROUTES` map (route prefix → allowed roles)
5. **Header injection** — `X-Tenant-ID`, `X-User-ID`, `X-Correlation-ID`
6. **Token expiry handling** — Check exp claim, redirect to login

In TanStack Start, ALL of this is replaced by:
- `beforeLoad` hooks on layout routes (auth check + role check)
- `tenantFunctionMiddleware` on server functions (tenant context)
- No header injection needed (server functions have direct DB access)

## 2. TanStack Router File-Based Routing Patterns

### Route File Naming Convention

TanStack Router uses a **flat file convention** with dots as path separators:

```
routes/
  __root.tsx                          # Root layout
  index.tsx                           # /
  _auth.tsx                           # Pathless layout (public)
  _auth.login.tsx                     # /login
  _auth.signup.tsx                    # /signup
  _authenticated.tsx                  # Pathless layout (auth guard)
  _authenticated.dashboard.tsx        # /dashboard
  _authenticated.patients.tsx         # /patients
  _authenticated.patients.$id.tsx     # /patients/$id
  _authenticated._admin.tsx           # Nested pathless layout (role guard)
  _authenticated._admin.billing.tsx   # /billing (admin-only)
  _platform.tsx                       # Pathless layout (super admin)
  _platform.index.tsx                 # /platform
  _platform.hospitals.tsx             # /platform/hospitals
```

### Key Patterns

**Pathless layouts** (prefix `_`): Don't add URL segments. Used for auth/role guards and shared chrome.

**Lazy loading** (`.lazy.tsx`): Split route into two files:
- `_authenticated.patients.tsx` — Route config + loader (eager)
- `_authenticated.patients.lazy.tsx` — Component (lazy loaded)

For this project (per D-14): Layout routes are eager, leaf routes use `.lazy()`.

**beforeLoad chain**: Each pathless layout's `beforeLoad` runs before its children. This creates a natural auth → role → data chain:
1. `_authenticated.tsx` beforeLoad: Check session, redirect to /login
2. `_authenticated._admin.tsx` beforeLoad: Check role is admin, redirect to /dashboard
3. `_authenticated._admin.billing.tsx` loader: Fetch billing data

### Route Context

`beforeLoad` can return context that child routes access:

```typescript
// _authenticated.tsx
beforeLoad: async () => {
  const session = await getTenantSessionServerFn()
  return { session } // Available to all child routes
}

// _authenticated._admin.tsx
beforeLoad: async ({ context }) => {
  const { session } = context
  if (!isAdminRole(session.profile.role)) {
    throw redirect({ to: '/dashboard' })
  }
  return { persona: 'admin' as const }
}
```

## 3. Route Hierarchy Design

### Flat File Structure (41 route files + 7 layout files)

```
routes/
  __root.tsx                                              # Global providers, error boundary
  index.tsx                                               # / → redirect to /dashboard or /login

  # Public auth routes
  _auth.tsx                                               # Auth layout (split-panel)
  _auth.login.tsx                                         # /login
  _auth.signup.tsx                                        # /signup
  _auth.consent.$id.tsx                                   # /consent/$id

  # Authenticated shell
  _authenticated.tsx                                      # Session guard + shared chrome setup

  # Admin routes (dashboard group)
  _authenticated._admin.tsx                               # Admin role guard + UniversalLayout persona="admin"
  _authenticated._admin.dashboard.tsx                     # /dashboard
  _authenticated._admin.patients.tsx                      # /patients
  _authenticated._admin.patients.$id.tsx                  # /patients/$id
  _authenticated._admin.patients.new.tsx                  # /patients/new
  _authenticated._admin.schedule.tsx                      # /schedule
  _authenticated._admin.billing.tsx                       # /billing
  _authenticated._admin.compliance.tsx                    # /compliance
  _authenticated._admin.documents.tsx                     # /documents
  _authenticated._admin.analytics.tsx                     # /analytics
  _authenticated._admin.settings.tsx                      # /settings
  _authenticated._admin.staff.tsx                         # /staff
  _authenticated._admin.statistics.tsx                    # /statistics
  _authenticated._admin.ai-assistant.tsx                  # /ai-assistant
  _authenticated._admin.api-docs.tsx                      # /api-docs

  # Provider routes
  _authenticated._provider.tsx                            # Provider role guard + UniversalLayout persona="provider"
  _authenticated._provider.provider.tsx                   # /provider
  _authenticated._provider.provider.patients.tsx          # /provider/patients
  _authenticated._provider.provider.patients.$id.tsx      # /provider/patients/$id
  _authenticated._provider.provider.schedule.tsx          # /provider/schedule
  _authenticated._provider.provider.settings.tsx          # /provider/settings

  # Facilities routes
  _authenticated._facilities.tsx                          # Facilities role guard + UniversalLayout persona="facilities"
  _authenticated._facilities.facilities.tsx               # /facilities
  _authenticated._facilities.facilities.alerts.tsx        # /facilities/alerts
  _authenticated._facilities.facilities.history.tsx       # /facilities/history
  _authenticated._facilities.facilities.map.tsx           # /facilities/map
  _authenticated._facilities.facilities.schedule.tsx      # /facilities/schedule
  _authenticated._facilities.facilities.settings.tsx      # /facilities/settings

  # Fulfillment routes
  _authenticated._fulfillment.tsx                         # Fulfillment role guard + UniversalLayout persona="fulfillment"
  _authenticated._fulfillment.fulfillment.tsx             # /fulfillment
  _authenticated._fulfillment.fulfillment.schedule.tsx    # /fulfillment/schedule
  _authenticated._fulfillment.fulfillment.settings.tsx    # /fulfillment/settings
  _authenticated._fulfillment.alerts.tsx                  # /alerts
  _authenticated._fulfillment.inventory.tsx               # /inventory
  _authenticated._fulfillment.queue.tsx                   # /queue

  # Platform (super admin) — separate top-level per D-02
  _platform.tsx                                           # Super admin guard + PlatformLayout
  _platform.index.tsx                                     # /platform
  _platform.hospitals.tsx                                 # /platform/hospitals
  _platform.hospitals.$id.tsx                             # /platform/hospitals/$id
  _platform.settings.tsx                                  # /platform/settings
  _platform.users.tsx                                     # /platform/users
```

### URL Mapping Verification

| Next.js Path | TanStack File | URL |
|---|---|---|
| `(dashboard)/dashboard/page.tsx` | `_authenticated._admin.dashboard.tsx` | `/dashboard` |
| `(dashboard)/patients/page.tsx` | `_authenticated._admin.patients.tsx` | `/patients` |
| `(dashboard)/patients/[id]/page.tsx` | `_authenticated._admin.patients.$id.tsx` | `/patients/:id` |
| `(provider)/provider/page.tsx` | `_authenticated._provider.provider.tsx` | `/provider` |
| `(platform)/platform/page.tsx` | `_platform.index.tsx` | `/platform` |

## 4. Data Layer Migration Strategy

### Per-Domain Server Functions Needed

Each route group needs its own server functions + data helpers. Following the established pattern from schedule:

| Domain | Server Function File | Server Data File | Data-Layer Contracts |
|--------|---------------------|-------------------|---------------------|
| Schedule | `schedule.ts` ✅ exists | `schedule-data.ts` ✅ exists | `schedule.ts` ✅ exists |
| Tenant/Session | `tenant.ts` ✅ exists | — | `tenant.ts` ✅ exists |
| Patients | `patients.ts` 🆕 | `patients-data.ts` 🆕 | `patients.ts` 🆕 |
| Billing | `billing.ts` 🆕 | `billing-data.ts` 🆕 | `billing.ts` 🆕 |
| Compliance | `compliance.ts` 🆕 | `compliance-data.ts` 🆕 | `compliance.ts` 🆕 |
| Documents | `documents.ts` 🆕 | `documents-data.ts` 🆕 | `documents.ts` 🆕 |
| Statistics | `statistics.ts` 🆕 | `statistics-data.ts` 🆕 | `statistics.ts` 🆕 |
| Facilities | `facilities.ts` 🆕 | `facilities-data.ts` 🆕 | `facilities.ts` 🆕 |
| Fulfillment | `fulfillment.ts` 🆕 | `fulfillment-data.ts` 🆕 | `fulfillment.ts` 🆕 |
| Platform | `platform.ts` 🆕 | `platform-data.ts` 🆕 | — (super admin, no shared hooks) |
| Staff | `staff.ts` 🆕 | `staff-data.ts` 🆕 | `staff.ts` 🆕 |

### Pattern to Follow (from schedule.ts)

```typescript
// 1. Server function (apps/web-vite/app/lib/server-fns/patients.ts)
export const getPatientsFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware])
  .handler(async ({ context }) => {
    return getPatientsList(context)
  })

// 2. Server data helper (apps/web-vite/app/lib/server/patients-data.ts)
export async function getPatientsList(ctx: TenantFunctionContext) {
  const supabase = createSupabaseServerClient()
  const { data } = await supabase
    .from('patients')
    .select('*')
    .eq('tenant_id', ctx.tenantId)
  return data
}

// 3. Data-layer contract (packages/data-layer/src/contracts/patients.ts)
export const PatientSchema = v.object({ ... })
export type Patient = v.InferOutput<typeof PatientSchema>

// 4. Data-layer hooks (packages/data-layer/src/patients/hooks.ts)
export function usePatientsQuery(runtime: DataLayerRuntime) { ... }
```

## 5. Layout Component Architecture

### UniversalLayout Replacement

The Next.js `UniversalLayout` wraps:
- `TenantProvider` — context for tenant data
- `CommandPaletteProvider` + `CommandPalette`
- `SidebarProvider` + role-specific sidebar
- `TopNavBar`
- `RightSidebarDrawer` (admin/provider only)
- `Toaster`

In TanStack Start, this splits across layout levels:

1. **`__root.tsx`** — QueryClientProvider, Toaster (already done)
2. **`_authenticated.tsx`** — Session context (via beforeLoad return), CommandPaletteProvider
3. **`_authenticated._admin.tsx`** — SidebarProvider + AdminSidebar + TopNavBar + RightSidebarDrawer

The key insight: TanStack's layout nesting means each concern goes at its natural level, not all bundled in one component.

### Platform Layout

`_platform.tsx` uses a completely separate layout (PlatformSidebar, no UniversalLayout) per D-02. This is a clean separation — different auth flow (super_admin check on is_super_admin flag) and different chrome.

## 6. Code Splitting Strategy

Per D-14:
- **Eager (layout routes):** `_authenticated.tsx`, `_authenticated._admin.tsx`, `_authenticated._provider.tsx`, etc. — these run auth checks and must be fast
- **Lazy (leaf routes):** All page routes use the `.lazy()` convention

TanStack Router supports this via route code splitting:
```typescript
// _authenticated._admin.patients.tsx (eager — just the route config + loader)
export const Route = createFileRoute('/_authenticated/_admin/patients')({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(patientsQueryOptions(context.session))
  },
})

// _authenticated._admin.patients.lazy.tsx (lazy — the component)
export const Route = createLazyFileRoute('/_authenticated/_admin/patients')({
  component: PatientsPage,
  pendingComponent: PatientsSkeleton,
})
```

## 7. Risk Analysis

### High Risk
- **Route count (48 files):** Largest single phase — plan wave parallelism carefully
- **Data layer gaps:** Only schedule + tenant have server functions. Need 9+ new domain server functions
- **UniversalLayout decomposition:** Splitting the monolithic layout into TanStack-native layers requires careful component restructuring

### Medium Risk
- **URL parity:** Must verify all 40 Next.js URLs map correctly to TanStack routes
- **Role guard accuracy:** Mapping `ROLE_PROTECTED_ROUTES` from middleware to `beforeLoad` checks — must match exactly
- **Dynamic route params:** `$id` validation with Valibot (D-11) — new pattern not yet established

### Low Risk
- **Auth flow:** `getTenantSessionServerFn` already proven in `_authenticated.tsx`
- **Server function middleware:** `tenantFunctionMiddleware` + `auditMutationMiddleware` already established
- **Query client integration:** `createDataLayerQueryClient()` already in `__root.tsx`

## 8. Migration Wave Strategy

Based on dependencies and D-17 ordering:

| Wave | Routes | Rationale |
|------|--------|-----------|
| 1 | Layout routes + Auth (4 pages) | Foundation — all other routes depend on these layouts |
| 2 | Dashboard group (13 pages) | Highest page count, most data layer work |
| 3 | Provider (5 pages) + Facilities (6 pages) | Share similar UniversalLayout pattern |
| 4 | Fulfillment (6 pages) + Platform (5 pages) + Root (1 page) | Final wave, platform is isolated |

## 9. Validation Architecture

### Verification Approach

1. **Route existence:** Every Next.js page has a corresponding TanStack route file
2. **URL parity:** `routeTree.gen.ts` lists all expected URL paths
3. **Auth guards:** Each role layout's `beforeLoad` checks the correct role set
4. **Data loading:** Each leaf route has a loader that calls `ensureQueryData`
5. **Code splitting:** Leaf routes have `.lazy.tsx` counterparts
6. **Build check:** `pnpm --filter @khanect/web-vite run build` succeeds
7. **Type check:** `pnpm --filter @khanect/web-vite run typecheck` succeeds

---

## RESEARCH COMPLETE
