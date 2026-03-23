# Platform Overview

- Route: `/platform`
- Route group: `(platform)`
- Wrapper file: `apps/web/src/app/(platform)/platform/page.tsx`
- Primary screen entry: `apps/web/src/features/platform-admin/pages/PlatformOverviewPage.tsx`
- Layout shell: `PlatformLayout`

## Purpose

Top-level platform administration overview with hospital metrics and the hospitals table.

## Supporting Components

- `apps/web/src/features/platform-admin/components/PlatformStatsCards.tsx`
- `apps/web/src/features/platform-admin/components/HospitalTable.tsx`
- `apps/web/src/features/platform-admin/components/CreateHospitalDialog.tsx`
- `apps/web/src/features/platform-admin/hooks/useHospitals.ts`

## Implementation Notes

- page content is fully feature-owned
- data loading, error states, and refresh behavior live inside the feature page component

## Related Docs

- [`./hospitals.md`](./hospitals.md)
