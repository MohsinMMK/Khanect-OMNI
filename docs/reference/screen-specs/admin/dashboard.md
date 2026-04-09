# Admin Dashboard

- Route: `/dashboard`
- Route group: `_authenticated._admin`
- Wrapper file: `apps/web-vite/src/routes/_authenticated._admin.dashboard.lazy.tsx`
- Primary screen entries:
  - `apps/web-vite/src/components/dashboard/StatsBentoCards.tsx`
  - `apps/web-vite/src/components/dashboard/DashboardPageClient.tsx`
- Layout shell: `AdminSidebar` shell
- Navigation source: `adminSidebarConfig`

## Purpose

Primary admin landing surface for operational overview, KPI bento cards, and the shared admin command-center view.

## Composition

- route-level header inside the route file
- `StatsBentoCards` for the KPI bento section
- `DashboardPageClient` for the control-tower content
- shared right drawer available through the admin shell

## Key Dependencies

- `apps/web-vite/src/components/dashboard/StatsBentoCards.tsx`
- `apps/web-vite/src/components/dashboard/DashboardPageClient.tsx`
- `apps/web-vite/src/components/shell/RightSidebarDrawer.tsx`

## Implementation Notes

- this route is one of the cleanest examples of the current thin-wrapper-plus-feature-components pattern
- the page itself remains responsible for the top-level title and intro copy
- the right drawer is available because the admin persona uses the admin shell

## Related Docs

- [`../admin/README.md`](./README.md)
- [`../../reference-map/layout-and-shell.md`](../../reference-map/layout-and-shell.md)
- [`../../spacing-and-layout/README.md`](../../spacing-and-layout/README.md)
