# Platform Screens

Verified against `apps/web-vite/app/routes/_platform.*` and platform shell files.

## Persona Scope

- route group: `_platform`
- layout route: `apps/web-vite/app/routes/_platform.tsx`
- shell: `PlatformShell` (from `components/shell/PlatformShell.tsx`)
- sidebar: `PlatformSidebar` (from `components/shell/PlatformSidebar.tsx`)
- sidebar config: `components/shell/platform-sidebar-config.ts`

## Route Inventory

| Route | Lazy Route File | Primary Screen Entry | Page Type | Doc Status |
| --- | --- | --- | --- | --- |
| `/platform` | `_platform.platform.lazy.tsx` | inline `PlatformOverviewPage` (110 lines) | inline | documented |
| `/platform/hospitals` | `_platform.platform.hospitals.lazy.tsx` | inline `PlatformHospitalsPage` (16 lines) | inline | documented |
| `/platform/hospitals/$id` | `_platform.platform.hospitals.$id.lazy.tsx` | inline `PlatformHospitalDetailPage` (102 lines) | inline | documented |
| `/platform/users` | `_platform.platform.users.lazy.tsx` | inline `PlatformUsersPage` | inline | documented |
| `/platform/settings` | `_platform.platform.settings.lazy.tsx` | inline `PlatformSettingsPage` | inline | documented |

## Notes

- All platform routes are TanStack Router flat files in `apps/web-vite/app/routes/`.
- All pages are inline in their lazy route files — no `features/platform-admin/pages/` directory exists.
- `PlatformShell` wraps `SidebarProvider` + `PlatformSidebar` + `SidebarInset`.
- **Removed/Incorrect references:** `app/app/(platform)/`, `features/platform-admin/pages/`, `PlatformStatsCards`, `HospitalTable`, `HospitalStatusBadge`, `UserTable`, `CreateHospitalDialog`, `useHospitals`, `useAllUsers` do not exist at claimed paths.
- Shared table components live in `components/tables/`: `PlatformHospitalsTable`, `PlatformHospitalUsersTable`, `PlatformUsersTable`.

## Screen Docs

- [`overview.md`](./overview.md)
- [`hospitals.md`](./hospitals.md)
- [`hospital-detail.md`](./hospital-detail.md)
- [`users.md`](./users.md)
- [`settings.md`](./settings.md)
