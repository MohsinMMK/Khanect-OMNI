# Admin Analytics

- Route: `/analytics`
- Route group: `(dashboard)`
- Wrapper file: `apps/web/src/app/(dashboard)/analytics/page.tsx`
- Primary screen entry: route-level composition with `AnalyticsLayout` and analytics dashboard components
- Layout shell: inherited `UniversalLayout persona="admin"` through `(dashboard)/layout.tsx`

## Purpose

Admin analytics dashboard for high-level operational, occupancy, and financial summary views.

## Supporting Components

- `apps/web/src/components/shared/layout/AnalyticsLayout.tsx`
- `apps/web/src/features/dashboard/components/analytics/DateRangeFilter.tsx`
- `apps/web/src/features/dashboard/components/analytics/ExportTools.tsx`
- `apps/web/src/features/dashboard/components/analytics/MetricCard.tsx`
- `apps/web/src/features/dashboard/components/analytics/AnalyticsCharts.tsx`

## Implementation Notes

- this page is route-composed rather than feature-page owned
- the route is not currently wired into `adminSidebarConfig`, so treat it as an admin utility page rather than a primary sidebar destination
- `AnalyticsLayout` exposes tabs for `/analytics/occupancy`, `/analytics/financial`, and `/analytics/operational`, but those App Router pages do not currently exist

## Related Docs

- [`./dashboard.md`](./dashboard.md)
- [`../../reference-map/routes.md`](../../reference-map/routes.md)
