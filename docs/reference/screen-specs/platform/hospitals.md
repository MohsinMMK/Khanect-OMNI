# Platform Hospitals

- Route: `/platform/hospitals`
- Route group: `_platform`
- Route file: `apps/web-vite/app/routes/_platform.platform.hospitals.lazy.tsx`
- Primary component: inline `PlatformHospitalsPage`
- Layout shell: `PlatformShell`

## Purpose

Dedicated hospitals management route within platform admin.

## Composition

- Thin wrapper around `PlatformHospitalsTable` with `p-6` padding

## Key Dependencies

- `apps/web-vite/app/components/tables/platform-hospitals-table.tsx` — `PlatformHospitalsTable`
- `apps/web-vite/app/components/shell/ContentSkeleton.tsx` — pending state

## Related Docs

- [`./overview.md`](./overview.md)
- [`./hospital-detail.md`](./hospital-detail.md)
