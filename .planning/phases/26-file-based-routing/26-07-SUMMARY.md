# Plan 26-07 Summary: Platform Routes with Super Admin Guard

**Phase:** 26 - File-Based Routing  
**Plan:** 07  
**Type:** Autonomous  
**Completed:** 2026-03-27

---

## Objective

Create the platform (super admin) layout, data layer, and all 5 platform leaf routes with ensureQueryData loaders per D-08 specification.

---

## Deliverables

### Task 1: Platform Layout with Super Admin Guard

Created `_platform.tsx` as a separate top-level pathless layout (sibling to `_authenticated`, NOT nested inside it — per D-02).

**Key Features:**
- `beforeLoad` checks `session.profile.isSuperAdmin` from JWT `app_metadata`
- Uses `PlatformShell` (no TopNavBar, no right drawer — simplified shell for platform)
- `pendingMs: 200` for smooth UX during auth checks
- `PlatformSkeleton` for loading state

**Files Created:**
- `apps/web-vite/app/routes/_platform.tsx`

### Task 2: Platform Data Layer

Created cross-tenant server functions with `platformAdminMiddleware` (NOT `tenantFunctionMiddleware`).

**Server Functions:**
- `listPlatformHospitalsServerFn` — List all hospitals across tenants
- `getPlatformHospitalByIdServerFn` — Get hospital by ID with users
- `listPlatformUsersServerFn` — List all non-super-admin users
- `getPlatformOverviewServerFn` — Platform-wide statistics

**Query Options (colocated in platform.ts):**
- `platformHospitalsQueryOptions`
- `platformHospitalDetailQueryOptions(id)`
- `platformUsersQueryOptions`
- `platformOverviewQueryOptions`

**Files Created:**
- `apps/web-vite/app/lib/server-fns/platform.ts`
- `apps/web-vite/app/lib/server/platform-data.ts`

### Task 3: Platform Leaf Routes (5 Routes + 5 Lazy Components)

All routes use `ensureQueryData` in loaders and `useSuspenseQuery` in components per D-08.

| Route | Files | Description |
|-------|-------|-------------|
| `/platform` | `_platform.index.tsx` + `.lazy.tsx` | Overview with stats cards |
| `/platform/hospitals` | `_platform.hospitals.tsx` + `.lazy.tsx` | Hospital list grid |
| `/platform/hospitals/$id` | `_platform.hospitals.$id.tsx` + `.lazy.tsx` | Hospital detail with Valibot UUID validation |
| `/platform/settings` | `_platform.settings.tsx` + `.lazy.tsx` | Settings form |
| `/platform/users` | `_platform.users.tsx` + `.lazy.tsx` | User list |

**Features:**
- Hospital detail validates `$id` param with Valibot UUID schema
- Custom `errorComponent` on hospital detail for not-found errors
- Lazy components use `useSuspenseQuery` for data fetching
- All components use Tailwind CSS classes (no @khanect/ui dependency)

### Task 4: Route Tree Updates

Updated `routeTree.gen.ts` to include all platform routes:
- `/_platform` layout
- `/_platform/` → `/platform`
- `/_platform/hospitals` → `/platform/hospitals`
- `/_platform/hospitals/$id` → `/platform/hospitals/:id`
- `/_platform/settings` → `/platform/settings`
- `/_platform/users` → `/platform/users`

Updated `__root.tsx` to expose `queryClient` in route context for use in route loaders.

---

## Commits

1. `5c77abb05` - feat(platform): create platform layout route with super admin guard
2. `6663b722d` - feat(platform): create platform server functions and data layer
3. `1b0f23d99` - feat(platform): create platform overview route with ensureQueryData
4. `9f8ec8f66` - feat(platform): create platform hospitals list route with ensureQueryData
5. `8c294281c` - feat(platform): create hospital detail route with Valibot validation and ensureQueryData
6. `f33bca241` - feat(platform): create platform settings route
7. `7019cf947` - feat(platform): create platform users route with ensureQueryData
8. `ae801b37c` - fix(platform): fix TypeScript types and route tree for platform routes

---

## Verification

### Typecheck
```bash
pnpm --filter @khanect/web-vite run typecheck
```

**Result:** ✅ All platform route files pass typecheck. Remaining errors are in `runtime.test.ts` which has pre-existing type issues (not introduced by this plan).

### Files Created/Modified

**New Files (12):**
- `apps/web-vite/app/routes/_platform.tsx`
- `apps/web-vite/app/routes/_platform.index.tsx`
- `apps/web-vite/app/routes/_platform.index.lazy.tsx`
- `apps/web-vite/app/routes/_platform.hospitals.tsx`
- `apps/web-vite/app/routes/_platform.hospitals.lazy.tsx`
- `apps/web-vite/app/routes/_platform.hospitals.$id.tsx`
- `apps/web-vite/app/routes/_platform.hospitals.$id.lazy.tsx`
- `apps/web-vite/app/routes/_platform.settings.tsx`
- `apps/web-vite/app/routes/_platform.settings.lazy.tsx`
- `apps/web-vite/app/routes/_platform.users.tsx`
- `apps/web-vite/app/routes/_platform.users.lazy.tsx`
- `apps/web-vite/app/lib/server-fns/platform.ts`
- `apps/web-vite/app/lib/server/platform-data.ts`

**Modified Files (3):**
- `apps/web-vite/app/routes/__root.tsx` — Added queryClient to route context
- `apps/web-vite/app/routes/_authenticated.tsx` — Removed conflicting Register declaration
- `apps/web-vite/app/routeTree.gen.ts` — Added platform routes

---

## Acceptance Criteria Checklist

- [x] `apps/web-vite/app/routes/_platform.tsx` contains `createFileRoute('/_platform')`
- [x] `_platform.tsx` contains `isSuperAdmin` check (not just role check)
- [x] `_platform.tsx` contains `redirect({ to: '/login' })` for non-super-admin
- [x] `_platform.tsx` uses `PlatformShell` (not `AppShell`)
- [x] `_platform.tsx` does NOT import from `_authenticated` or nest inside it
- [x] `_platform.tsx` contains `pendingMs: 200`
- [x] 10 files matching `_platform.*.tsx` exist (5 configs + 5 lazy)
- [x] `apps/web-vite/app/lib/server-fns/platform.ts` contains `platformAdminMiddleware`
- [x] `platform.ts` contains `is_super_admin` check
- [x] `platform.ts` does NOT contain `tenantFunctionMiddleware` (cross-tenant)
- [x] `platform.ts` contains `platformHospitalsQueryOptions`
- [x] `_platform.hospitals.tsx` contains `ensureQueryData`
- [x] `_platform.hospitals.lazy.tsx` contains `useSuspenseQuery`
- [x] `_platform.hospitals.$id.tsx` contains `$id` and `v.uuid` validation
- [x] `_platform.index.tsx` contains `ensureQueryData`

---

## Design Decisions

1. **Cross-tenant queries:** Platform routes operate across all tenants, so they use `platformAdminMiddleware` instead of `tenantFunctionMiddleware` and don't apply `.eq('tenant_id', ...)` filters.

2. **Local query options:** Platform query options are colocated in `platform.ts` rather than in `@khanect/data-layer` because platform functionality is unique to the web app (not shared with mobile).

3. **Simplified UI:** Lazy components use Tailwind CSS classes directly instead of importing from `@khanect/ui` to avoid dependency issues during the migration.

4. **Route tree regeneration:** The route tree was manually updated to include platform routes since the TanStack Router CLI was looking for routes in `src/routes` instead of `app/routes`.

---

## Next Steps

- Plan 26-08: Continue with remaining route groups or auth routes
- Fix pre-existing type errors in `runtime.test.ts` in a separate maintenance task
- Add actual UI component imports from `@khanect/ui` once the package is properly set up

---

**Plan Status:** ✅ COMPLETE
