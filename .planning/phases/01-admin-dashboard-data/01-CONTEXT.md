# Phase 01: Admin Dashboard Real-Time Data — Context

**Gathered:** 2026-04-30
**Status:** Ready for execution

<domain>
## Phase Boundary

Replace hardcoded mock data in the admin dashboard's chart widgets with live API calls. Add two new widgets (alerts-feed, bed-occupancy) to complete the operational overview. Fix the unbounded Promise.all in the statistics aggregation engine.

Scope: Web dashboard only (`apps/web-vite/`). Does NOT include mobile dashboards or backend service rewrites beyond adding necessary query endpoints.

</domain>

<decisions>
## Implementation Decisions

### Data source for widgets
- **D-01:** Chart widgets query the existing `statistics.getOverview()` endpoint for aggregate data where possible
- **D-02:** Per-widget-specific data (alerts list, bed status) gets dedicated lightweight endpoints to avoid over-fetching
- **D-03:** Bed availability stays as a prop-fed widget (not from stats API) until inpatient service exposes real-time bed counts

### Widget sizing
- Stat widgets: 1×1 default, max 2×1 (already implemented)
- Chart widgets: keep existing sizes (2×1 for inpatient, 1×2 for occupancy, 1×1 for wait time/revenue)
- New alerts-feed: 1×2 default (tall list), max 2×3
- New bed-occupancy: 2×1 default (wide overview), max 3×2

### Query pattern
- **D-04:** Each widget uses its own `useQuery` hook — no shared query at dashboard page level (keeps widgets decoupled)
- **D-05:** `staleTime: 30_000` for stats widgets (30s refresh), `staleTime: 60_000` for alerts (1m)

### Statistics engine fix
- **D-06:** Replace `Promise.all` with sequential `await` in `statistics-data.ts` (same pattern as fulfillment-data.ts fix)

</decisions>

<canonical_refs>
## Canonical References

### Widget system
- `apps/web-vite/app/components/dashboard/widgets/registry.ts` — Widget definitions and registry
- `apps/web-vite/app/lib/dashboard/useDashboardLayout.ts` — Layout persistence and default layouts
- `apps/web-vite/app/components/dashboard/DashboardGrid.tsx` — Grid rendering with react-grid-layout

### Data layer
- `apps/web-vite/app/lib/server/statistics-data.ts` — 12-query statistics aggregation engine
- `apps/web-vite/app/lib/server-fns/statistics.ts` — Server functions for stats + export
- `packages/data-layer/src/statistics/` — Shared query options and hooks

### Backend data sources
- `apps/web-vite/app/lib/server/dashboard-data.ts` — Layout persistence (Supabase kv_store)
- `services/backend/inpatient/` — Bed status service
- `services/backend/fulfillment/` — Alert/queue service

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `statisticsOverviewQueryOptions` — already returns `patientCount`, `staffCount`, `appointmentsTodayCount`, `revenueThisMonth`
- `DashboardStats` contract in `packages/data-layer/src/contracts/statistics.ts` — extendable for new fields
- `useDashboardLayout` hook — handles persistence; new widgets just need IDs added to registry + default layout

### Established Patterns
- Widgets self-fetch data via `useQuery` (StatsRowWidget pattern)
- Server functions use `jwtInterceptorMiddleware` → `tenantFunctionMiddleware` → handler
- Props passed via `widgetProps` record in dashboard page (for non-data props like hardcoded values)

### Integration Points
- New widgets need: (1) component file, (2) registry entry, (3) default layout positions, (4) optional widgetProps entry
- Chart widgets need to swap from static prop data to `useQuery` inside the component

</code_context>

<deferred>
## Deferred Ideas

- SSE real-time updates for dashboard — Phase 01 focuses on static API queries first
- Widget data table modals for a11y — post-phase enhancement
- Department filter on dashboard — multi-hospital context, needs design decision

</deferred>

---

*Phase: 01-admin-dashboard-data*
*Context gathered: 2026-04-30*
