# Plan 26-01 Summary: Shared Shell Infrastructure & Role-Gated Layouts

**Phase:** 26 - File-Based Routing  
**Plan:** 01  
**Type:** Autonomous  
**Wave:** 1  
**Status:** ✅ Complete  

---

## Objective

Build the shared shell infrastructure, role-gated layout routes, and Wave 0 test scaffolding for TanStack Start. This plan creates the foundation that every authenticated route renders within.

---

## Tasks Executed

### Task 0: Wave 0 Test Infrastructure ✅

Created test scaffolding for route guard and label validation:

- `apps/web-vite/app/routes/__tests__/route-guards.test.ts`
  - Validates ROLE_ALLOWED mapping for all 4 personas
  - Ensures no guard includes super_admin
  - 6 test assertions

- `apps/web-vite/app/routes/__tests__/route-labels.test.ts`
  - Placeholder tests for route label coverage
  - Validates 4 operational personas

**Verification:** All 8 tests pass

---

### Task 1: Shared Shell Components ✅

Created 20 files in `apps/web-vite/app/components/shell/`:

| Component | Purpose |
|-----------|---------|
| `AppShell.tsx` | Universal layout wrapper with SidebarProvider, TopNavBar, RightSidebarDrawer |
| `TopNavBar.tsx` | Top navigation with breadcrumbs, search trigger, notifications |
| `AppBreadcrumb.tsx` | Breadcrumb with persona switcher dropdown |
| `AdminSidebar.tsx` | Admin persona sidebar navigation |
| `ProviderSidebar.tsx` | Provider persona sidebar navigation |
| `FacilitiesSidebar.tsx` | Facilities persona sidebar navigation |
| `FulfillmentSidebar.tsx` | Fulfillment persona sidebar navigation |
| `PlatformSidebar.tsx` | Platform admin sidebar navigation |
| `PlatformShell.tsx` | Simplified shell for platform routes |
| `RightSidebarDrawer.tsx` | Right drawer with calendar/copilot triggers |
| `skeletons.tsx` | AuthenticatedSkeleton, RoleLayoutSkeleton, PlatformSkeleton, AuthSkeleton |
| `error-components.tsx` | RootErrorComponent, AuthErrorComponent, RouteErrorCard, NotFoundComponent |
| `route-labels.ts` | ROUTE_LABELS, PERSONA_ROOTS, ROLE_ALLOWED mappings |
| `sidebar-config.ts` | Shared sidebar config types |
| `admin-sidebar-config.ts` | Admin navigation config (dropped /education, /articles, /chats) |
| `provider-sidebar-config.ts` | Provider navigation config |
| `facilities-sidebar-config.ts` | Facilities navigation config |
| `fulfillment-sidebar-config.ts` | Fulfillment navigation config |
| `platform-sidebar-config.ts` | Platform navigation config |

**Key Features:**
- Uses TanStack Router primitives (`Link`, `useRouterState`, `useNavigate`)
- No Next.js imports (`usePathname`, `next/navigation`, `next/link`)
- Active state detection via `useRouterState`
- Semantic CSS tokens only (no hardcoded colors)
- Animate-pulse skeletons with motion-reduce support

---

### Task 2: Layout Routes with Role Guards ✅

Created/upgraded 6 layout route files:

| File | Purpose |
|------|---------|
| `__root.tsx` | Global error/404 boundaries, queryClient export |
| `_authenticated.tsx` | Session guard with AuthenticatedSkeleton, AuthErrorComponent |
| `_authenticated._admin.tsx` | Admin role guard (allows admin, provider, staff) |
| `_authenticated._provider.tsx` | Provider role guard (allows provider, admin) |
| `_authenticated._facilities.tsx` | Facilities role guard (allows staff, admin) |
| `_authenticated._fulfillment.tsx` | Fulfillment role guard (allows staff, admin, provider) |

**Role Guard Pattern:**
```typescript
beforeLoad: async ({ context }) => {
  const { session } = context as RouteContext
  if (!ROLE_ALLOWED.admin.includes(session.profile.role)) {
    throw redirect({ to: '/login' })
  }
  return { persona: 'admin' as const }
},
pendingComponent: () => <RoleLayoutSkeleton persona="admin" />,
pendingMs: 200,
```

**Route Tree Updates:**
- Regenerated `routeTree.gen.ts` with new role layout routes
- Moved dashboard under `_admin` layout (`_authenticated._admin.dashboard.tsx`)

---

## Dependencies Added

- `@khanect/ui` workspace package (shared UI utilities)
- `@phosphor-icons/react` (icons)
- `clsx` & `tailwind-merge` (for @khanect/ui)

---

## Verification Results

### Tests
```
✓ app/routes/__tests__/route-guards.test.ts (6 tests)
✓ app/routes/__tests__/route-labels.test.ts (2 tests)

Test Files: 2 passed
     Tests: 8 passed
```

### Typecheck
- Shell components: ✅ Type-safe
- Route files: ✅ Type-safe (pre-existing test errors unrelated to this plan)
- No Next.js imports in new files: ✅ Verified

---

## Files Modified

### Created (45 files)
- 19 shell component/config files
- 6 layout route files
- 2 test files
- 1 route tree file
- 1 router config file
- 1 dashboard route (renamed)
- 3 packages/ui files
- 4 package.json/tsconfig/vite.config updates

### Key Links
- Layout routes import `ROLE_ALLOWED` from `route-labels.ts` for testability
- Layout routes render `AppShell` with correct `persona` prop
- `AppShell` renders appropriate `SidebarComponent` based on persona
- `__root.tsx` provides `queryClient` and error boundaries

---

## Acceptance Criteria Verification

| Criterion | Status |
|-----------|--------|
| `AppShell.tsx` contains SidebarProvider and persona | ✅ |
| `TopNavBar.tsx` contains bg-sidebar/80 | ✅ |
| `AppBreadcrumb.tsx` contains PERSONA_ROOTS | ✅ |
| `sidebar-config.ts` contains adminSidebarConfig, no /education | ✅ |
| `AdminSidebar.tsx` imports from @tanstack/react-router, has activeProps | ✅ |
| `route-labels.ts` contains ROUTE_LABELS, PERSONA_ROOTS, ROLE_ALLOWED | ✅ |
| `skeletons.tsx` contains AuthenticatedSkeleton and animate-pulse | ✅ |
| `error-components.tsx` contains RootErrorComponent, WarningCircle | ✅ |
| `PlatformShell.tsx` contains SidebarProvider, no TopNavBar | ✅ |
| `__root.tsx` contains errorComponent and notFoundComponent | ✅ |
| `_authenticated.tsx` has pendingComponent, pendingMs: 200 | ✅ |
| Role layouts have beforeLoad with ROLE_ALLOWED checks | ✅ |
| Role layouts render AppShell with correct persona | ✅ |

---

## Success Criteria

- [x] Wave 0 test scaffolding created for route guard and label validation
- [x] 14+ shell component files created
- [x] 4 new role layout routes + 2 upgraded layout routes
- [x] Role guards match Next.js middleware ROLE_PROTECTED_ROUTES exactly
- [x] Tests pass
- [x] Each task committed atomically

---

## Next Steps

This plan completes the foundation for Phase 26. Subsequent plans (02-06) can now build leaf routes on top of these layout foundations:

- Plan 02: Admin leaf routes (dashboard, patients, schedule, etc.)
- Plan 03: Provider leaf routes
- Plan 04: Facilities leaf routes
- Plan 05: Fulfillment leaf routes
- Plan 06: Platform & Auth routes

---

**Committed:**
- `99294e5` - Task 0: Wave 0 test infrastructure
- `be27985` - Task 1: Shared shell components
- `d1a74d9` - Task 2: Layout routes with role guards
