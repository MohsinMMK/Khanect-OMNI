# Platform Overview

- Route: `/platform`
- Route group: `_platform`
- Wrapper file: `apps/web-vite/app/routes/_platform/platform/page.lazy.tsx`
- Primary screen entry: `apps/web-vite/app/components/platform/pages/PlatformOverviewPage.tsx`
- Layout shell: `PlatformLayout`

## Purpose

Top-level platform administration overview with hospital metrics and the hospitals table.

## Supporting Components

- `apps/web-vite/app/components/platform/components/PlatformStatsCards.tsx`
- `apps/web-vite/app/components/platform/components/HospitalTable.tsx`
- `apps/web-vite/app/components/platform/components/CreateHospitalDialog.tsx`
- `apps/web-vite/app/components/platform/hooks/useHospitals.ts`

## Implementation Notes

- page content is fully feature-owned
- data loading, error states, and refresh behavior live inside the feature page component

## Related Docs

- [`./hospitals.md`](./hospitals.md)
