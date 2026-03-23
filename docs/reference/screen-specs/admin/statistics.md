# Admin Statistics

- Route: `/statistics`
- Route group: `(dashboard)`
- Wrapper file: `apps/web/src/app/(dashboard)/statistics/page.tsx`
- Primary screen entry: route-level composition using:
  - `apps/web/src/features/statistics/components/StatisticsControls.tsx`
  - `apps/web/src/features/statistics/components/StatisticsActiveTab.tsx`
  - `apps/web/src/features/statistics/lib/statistics-route-state.ts`
- Layout shell: `UniversalLayout persona="admin"`

## Purpose

Admin reporting and analytics surface driven by route state and feature components rather than a single page-content wrapper.

## Key Dependencies

- `apps/web/src/features/statistics/components/*`
- `apps/web/src/components/shared/layout/AnalyticsLayout.tsx`

## Implementation Notes

- `/statistics` is live and documented here
- `/analytics` is a separate admin route with overlapping intent but a different implementation path; see [`analytics.md`](./analytics.md)
- KPI cards and charts should follow chart-token and semantic-token guidance rather than raw palette classes

## Related Docs

- [`../../08-design-system-quick-reference.md`](../../08-design-system-quick-reference.md)
- [`../admin/README.md`](./README.md)
