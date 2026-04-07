# Admin Analytics

- Route: `/analytics`
- Route group: `_authenticated._admin`
- Wrapper file: `apps/web-vite/app/routes/_authenticated._admin.analytics.lazy.tsx`
- Primary screen entry: route-level composition with an executive summary wrapper plus `StatisticsReportsDashboard`
- Layout shell: `AppShell persona="admin"`

## Purpose

Executive-insights surface for administrators. This route highlights the strongest financial, compliance, and operational movements, then links back into `/statistics` for detailed reporting.

## Supporting Components

- `apps/web-vite/app/routes/_authenticated._admin.analytics.lazy.tsx`
- `apps/web-vite/app/components/statistics/StatisticsReportsDashboard.tsx`
- `apps/web-vite/app/lib/server/statistics-data.ts`

## Implementation Notes

- this page shares the same tenant-safe reporting contract as `/statistics`
- the route remains a secondary admin destination focused on insight cards and executive framing rather than full report density
- the page cross-links to `/statistics` for detailed drill-down work

## Related Docs

- [`./dashboard.md`](./dashboard.md)
- [`../../reference-map/routes.md`](../../reference-map/routes.md)
