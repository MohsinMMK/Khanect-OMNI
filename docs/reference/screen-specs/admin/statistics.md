# Admin Statistics

- Route: `/statistics`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._admin.statistics.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._admin.statistics.lazy.tsx` (inline `StatisticsPage`)
- Primary screen entries:
  - Inline `StatisticsPage` with inline `Sparkline` helper
  - `apps/web-vite/app/components/statistics/StatisticsReportsDashboard.tsx`
  - `apps/web-vite/app/lib/server/statistics-data.ts`
  - `apps/web-vite/app/lib/statistics/reporting-view-model.ts`
- Layout shell: `AppShell persona="admin"`

## Purpose

Tenant-scoped reporting hub for operational personas, department health, finance, and compliance. This is the sole admin reporting workspace — the former `/analytics` executive view has been merged in.

## Key Dependencies

- `apps/web-vite/app/routes/_authenticated._admin.statistics.lazy.tsx` - Inline page with header, filters, insight strip, and dashboard
- `apps/web-vite/app/components/statistics/StatisticsReportsDashboard.tsx`
- `apps/web-vite/app/lib/server-fns/statistics.ts` - Server functions and queries
- `apps/web-vite/app/lib/statistics/reporting-view-model.ts` - Report data builder
- `apps/web-vite/app/lib/statistics/export.ts` - CSV export utilities
- `@khanect/ui` chart, tabs, table, select, card, badge, skeleton, and button primitives
- `recharts` for sparkline mini-charts in insight strip

## Implementation Notes

- `/statistics` is the sole admin reporting destination (the former `/analytics` route has been merged in)
- **The page component is inline** in the lazy route file, with an inline `Sparkline` helper component for the insight strip
- **Compact header layout:** page title, Live badge, Refresh/Export actions, and inline filters (date range, persona, department selects) are all rendered in two tight rows at the top of the page — not inside the dashboard component
- **Executive insight strip:** 3 compact horizontal pills (collection rate, operational risk, service pressure) with semantic color-coded left borders (`success`, `destructive`, `info`), inline sparkline mini-charts, and hover-lift micro-interaction
- The `StatisticsReportsDashboard` component runs in `headless` mode — it skips its own card header and renders only the collapsible exports section and the 4-tab dashboard (Overview, Personas, Departments, Finance)
- Filters support client-side persona/department slicing against the loaded reporting payload
- Loading state uses `Skeleton` components matching the compact layout
- KPI cards and charts follow semantic/chart token guidance rather than raw palette classes

## Related Docs

- [`../../08-design-system-quick-reference.md`](../../08-design-system-quick-reference.md)
- [`../admin/README.md`](./README.md)
