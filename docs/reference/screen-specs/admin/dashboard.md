# Admin Dashboard

- Route: `/dashboard`
- Route group: `(dashboard)`
- Wrapper file: `apps/web/src/app/(dashboard)/dashboard/page.tsx`
- Primary screen entries:
  - `apps/web/src/features/dashboard/components/StatsBentoCards.tsx`
  - `apps/web/src/features/dashboard/components/DashboardPageClient.tsx`
- Layout shell: `UniversalLayout persona="admin"`
- Navigation source: `adminSidebarConfig`

## Purpose

Primary admin landing surface for operational overview, KPI bento cards, and the shared admin command-center view.

## Composition

- route-level header inside `page.tsx`
- `StatsBentoCards` for the KPI bento section
- `DashboardPageClient` for the control-tower content
- shared right drawer available through `UniversalLayout`

## Key Dependencies

- `apps/web/src/features/dashboard/components/StatsBentoCards.tsx`
- `apps/web/src/features/dashboard/components/DashboardPageClient.tsx`
- `apps/web/src/components/shared/layout/RightSidebarDrawer.tsx`

## Implementation Notes

- this route is one of the cleanest examples of the current thin-wrapper-plus-feature-components pattern
- the page itself remains responsible for the top-level title and intro copy
- the right drawer is available because the admin persona uses `UniversalLayout`

## Related Docs

- [`../admin/README.md`](./README.md)
- [`../../reference-map/layout-and-shell.md`](../../reference-map/layout-and-shell.md)
- [`../../spacing-and-layout/README.md`](../../spacing-and-layout/README.md)
