# Admin Statistics

- Route: `/statistics`
- Route group: `_authenticated._admin`
- Wrapper file: `apps/web-vite/app/routes/_authenticated._admin.statistics.lazy.tsx`
- Primary screen entry: route-level composition using:
  - `apps/web-vite/app/components/statistics/StatisticsReportsDashboard.tsx`
  - `apps/web-vite/app/lib/server/statistics-data.ts`
  - `apps/web-vite/app/lib/statistics/reporting-view-model.ts`
- Layout shell: `AppShell persona="admin"`

## Purpose

Tenant-scoped reporting hub for operational personas, department health, finance, and compliance. This route is the detailed admin reporting workspace and owns the denser chart/table experience.

## Key Dependencies

- `apps/web-vite/app/components/statistics/*`
- `@khanect/ui` chart, tabs, table, select, card, and alert primitives

## Implementation Notes

- `/statistics` is the primary admin reporting destination
- `/analytics` consumes the same reporting contract but presents an executive-insights wrapper; see [`analytics.md`](./analytics.md)
- filters currently support client-side persona/department slicing against the loaded reporting payload
- KPI cards and charts follow semantic/chart token guidance rather than raw palette classes

## Related Docs

- [`../../08-design-system-quick-reference.md`](../../08-design-system-quick-reference.md)
- [`../admin/README.md`](./README.md)
