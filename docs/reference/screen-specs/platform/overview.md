# Platform Overview

- Route: `/platform`
- Route group: `_platform`
- Route file: `apps/web-vite/app/routes/_platform.platform.lazy.tsx`
- Primary component: inline `PlatformOverviewPage`
- Layout shell: `PlatformShell`

## Purpose

Top-level platform administration overview with hospital metrics and a summary hospitals table.

## Composition

- 4 stat cards: Total Hospitals, Active Hospitals, Total Users, New This Month
- `PlatformHospitalsTable variant="summary"` for preview
- Quick Actions card with links to `/platform/hospitals` and `/platform/users`
- System Status card

## Key Dependencies

- `apps/web-vite/app/components/tables/platform-hospitals-table.tsx` — `PlatformHospitalsTable`
- `apps/web-vite/app/lib/server-fns/platform.ts` — `platformOverviewQueryOptions`
- `apps/web-vite/app/components/shell/ContentSkeleton.tsx` — pending state

## Related Docs

- [`./hospitals.md`](./hospitals.md)
