# Shared Sidebar Refactor Implementation Plan

> **STATUS: COMPLETED / SUPERSEDED**  
> This plan has been superseded by the `UniversalLayout` migration. All personas now use `UniversalLayout` with shared sidebar configuration via `SharedSidebar`.

**Original Goal:** Refactor provider, fulfillment, and facilities to use the same shared sidebar implementation as admin so all personas stay visually and behaviorally aligned.

**Outcome:** Instead of refactoring individual AppShells, we created `UniversalLayout` as a single source of truth for all persona layouts. The legacy AppShells (`AppShell.tsx`, `ProviderAppShell.tsx`, `FacilitiesAppShell.tsx`, `FulfillmentAppShell.tsx`) have been removed.

**Architecture:** Create a reusable configurable sidebar component in the shared layout layer and drive persona differences through configuration objects instead of separate implementations. Keep app shells responsible for content/right-rail layout while the shared sidebar owns collapse behavior, header rendering, section labels, nav items, and account menu rendering.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Tailwind CSS, Base UI sidebar primitives, next-themes

---

### Task 1: Create the shared sidebar configuration model

**Files:**
- Create: `apps/web/src/components/shared/layout/sidebar-config.ts`

**Step 1: Define config types**

Add:
- `SidebarNavItem`
- `SidebarNavGroup`
- `SidebarAccountConfig`
- `SharedSidebarConfig`

Include exact fields for route href, label, icon, active icon, and account destination paths.

**Step 2: Export persona configs**

Create configs for:
- admin
- provider
- fulfillment
- facilities

**Step 3: Commit**

```bash
git add apps/web/src/components/shared/layout/sidebar-config.ts
git commit -m "refactor: add shared sidebar config model"
```

### Task 2: Build the reusable shared sidebar component

**Files:**
- Create: `apps/web/src/components/shared/layout/SharedSidebar.tsx`
- Modify: `apps/web/src/components/shared/layout/Sidebar.tsx`

**Step 1: Implement the shared component**

Base it on the current admin sidebar behavior:
- shared header with `Khanect`
- shared collapsed logo/toggle interaction
- shared nav groups and items
- shared account menu
- hydration-safe account menu rendering

**Step 2: Convert admin sidebar to wrapper**

Make `Sidebar.tsx` a thin wrapper that passes the admin config into `SharedSidebar`.

**Step 3: Commit**

```bash
git add apps/web/src/components/shared/layout/SharedSidebar.tsx apps/web/src/components/shared/layout/Sidebar.tsx
git commit -m "refactor: extract shared sidebar component"
```

### Task 3: Replace provider, fulfillment, and facilities sidebars

**Files:**
- Modify: `apps/web/src/components/shared/layout/ProviderSidebar.tsx`
- Modify: `apps/web/src/components/shared/layout/FulfillmentSidebar.tsx`
- Modify: `apps/web/src/components/shared/layout/FacilitiesSidebar.tsx`

**Step 1: Replace each file with thin wrappers**

Each file should import `SharedSidebar` and the corresponding config, then render the shared component.

**Step 2: Remove obsolete local logic**

Delete:
- custom collapse state
- GSAP width animation
- duplicated nav item helpers
- duplicated account menu code

**Step 3: Commit**

```bash
git add apps/web/src/components/shared/layout/ProviderSidebar.tsx apps/web/src/components/shared/layout/FulfillmentSidebar.tsx apps/web/src/components/shared/layout/FacilitiesSidebar.tsx
git commit -m "refactor: replace persona sidebars with shared implementation"
```

### Task 4: Align shared layout exports and shells

**Files:**
- Modify: `apps/web/src/components/shared/layout/index.ts`
- Modify: `apps/web/src/components/shared/layout/ProviderAppShell.tsx`
- Modify: `apps/web/src/components/shared/layout/FulfillmentAppShell.tsx`
- Modify: `apps/web/src/components/shared/layout/FacilitiesAppShell.tsx`

**Step 1: Export any new shared sidebar modules needed by wrappers**

**Step 2: Verify shells no longer rely on persona-specific sidebar behavior**

Keep:
- existing content panes
- right-side panel logic

Remove any now-obsolete imports or spacing hacks introduced by the old sidebars.

**Step 3: Commit**

```bash
git add apps/web/src/components/shared/layout/index.ts apps/web/src/components/shared/layout/ProviderAppShell.tsx apps/web/src/components/shared/layout/FulfillmentAppShell.tsx apps/web/src/components/shared/layout/FacilitiesAppShell.tsx
git commit -m "refactor: align persona shells with shared sidebar"
```

### Task 5: Verify and clean up

**Files:**
- Modify if needed: affected shared layout files

**Step 1: Run type-check**

Run:

```bash
pnpm --dir apps/web exec tsc --noEmit --pretty false
```

Expected: PASS with no TypeScript errors.

**Step 2: Run targeted lint**

Run:

```bash
pnpm --dir apps/web exec eslint src/components/shared/layout/SharedSidebar.tsx src/components/shared/layout/Sidebar.tsx src/components/shared/layout/ProviderSidebar.tsx src/components/shared/layout/FulfillmentSidebar.tsx src/components/shared/layout/FacilitiesSidebar.tsx src/components/shared/layout/ProviderAppShell.tsx src/components/shared/layout/FulfillmentAppShell.tsx src/components/shared/layout/FacilitiesAppShell.tsx
```

Expected: PASS with no lint errors.

**Step 3: Final review**

Confirm parity for:
- admin
- provider
- fulfillment
- facilities

**Step 4: Commit**

```bash
git add docs/plans/2026-03-08-shared-sidebar-refactor-design.md docs/plans/2026-03-08-shared-sidebar-refactor-plan.md apps/web/src/components/shared/layout apps/web/src/components/shared/layout/index.ts
git commit -m "refactor: unify sidebar implementations across personas"
```
