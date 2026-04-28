# Platform Screen Specs

> Route group: _platform | Shell: PlatformSidebar | Config: platformSidebarConfig | Sidebar: [`../left-sidebar.md`](../left-sidebar.md)


---

## Source: hospital-detail.md

# Platform Hospital Detail

- Route: `/platform/hospitals/$id`
- Route group: `_platform`
- Route file: `apps/web-vite/app/routes/_platform.platform.hospitals.$id.lazy.tsx`
- Primary component: inline `PlatformHospitalDetailPage`
- Layout shell: `PlatformShell`

## Purpose

Detail route for a single hospital, including hospital status and user listing.

## Composition

- Back button â†’ `/platform/hospitals`
- Hospital name + active/inactive badge + slug
- Deactivate/Activate and Edit buttons (placeholder actions)
- 3 stat cards: Plan Type, Users, Created date
- Hospital Users section with `PlatformHospitalUsersTable`
- "Add User" button (placeholder)

## Key Dependencies

- `apps/web-vite/app/components/tables/platform-hospital-users-table.tsx` â€” `PlatformHospitalUsersTable`
- `apps/web-vite/app/lib/server-fns/platform.ts` â€” `platformHospitalDetailQueryOptions`
- `apps/web-vite/app/components/shell/ContentSkeleton.tsx` â€” pending state

## Related Docs

- [`./hospitals.md`](./hospitals.md)
- [`./users.md`](./users.md)


---

## Source: hospitals.md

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

- `apps/web-vite/app/components/tables/platform-hospitals-table.tsx` â€” `PlatformHospitalsTable`
- `apps/web-vite/app/components/shell/ContentSkeleton.tsx` â€” pending state

## Related Docs

- [`./overview.md`](./overview.md)
- [`./hospital-detail.md`](./hospital-detail.md)


---

## Source: overview.md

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

- `apps/web-vite/app/components/tables/platform-hospitals-table.tsx` â€” `PlatformHospitalsTable`
- `apps/web-vite/app/lib/server-fns/platform.ts` â€” `platformOverviewQueryOptions`
- `apps/web-vite/app/components/shell/ContentSkeleton.tsx` â€” pending state

## Related Docs

- [`./hospitals.md`](./hospitals.md)


---

## Source: README.md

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
- All pages are inline in their lazy route files â€” no `features/platform-admin/pages/` directory exists.
- `PlatformShell` wraps `SidebarProvider` + `PlatformSidebar` + `SidebarInset`.
- **Removed/Incorrect references:** `app/app/(platform)/`, `features/platform-admin/pages/`, `PlatformStatsCards`, `HospitalTable`, `HospitalStatusBadge`, `UserTable`, `CreateHospitalDialog`, `useHospitals`, `useAllUsers` do not exist at claimed paths.
- Shared table components live in `components/tables/`: `PlatformHospitalsTable`, `PlatformHospitalUsersTable`, `PlatformUsersTable`.

## Screen Docs

- [`overview.md`](./overview.md)
- [`hospitals.md`](./hospitals.md)
- [`hospital-detail.md`](./hospital-detail.md)
- [`users.md`](./users.md)
- [`settings.md`](./settings.md)


---

## Source: settings.md

# Platform Settings

- Route: `/platform/settings`
- Route group: `_platform`
- Route file: `apps/web-vite/app/routes/_platform.platform.settings.lazy.tsx`
- Primary component: inline `PlatformSettingsPage`
- Layout shell: `PlatformShell`

## Purpose

Placeholder platform settings route.

## Implementation Notes

- Current implementation is intentionally minimal and shows a coming-soon style card
- Do not infer a full platform-settings workflow from this page yet

## Related Docs

- [`./overview.md`](./overview.md)


---

## Source: users.md

# Platform Users

- Route: `/platform/users`
- Route group: `_platform`
- Route file: `apps/web-vite/app/routes/_platform.platform.users.lazy.tsx`
- Primary component: inline `PlatformUsersPage`
- Layout shell: `PlatformShell`

## Purpose

Cross-tenant user listing with search and pagination.

## Composition

- Thin wrapper around `PlatformUsersTable` with `p-6` padding

## Key Dependencies

- `apps/web-vite/app/components/tables/platform-users-table.tsx` â€” `PlatformUsersTable`
- `apps/web-vite/app/components/shell/ContentSkeleton.tsx` â€” pending state

## Related Docs

- [`./hospital-detail.md`](./hospital-detail.md)
