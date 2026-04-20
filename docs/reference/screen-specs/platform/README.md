# Platform Screens

Verified against `apps/web-vite/app/app/(platform)` and `apps/web-vite/app/features/platform-admin/pages`.

## Persona Scope

- route group: `(platform)`
- layout file: `apps/web-vite/app/app/(platform)/layout.tsx`
- shell: `PlatformLayout`
- sidebar: `apps/web-vite/app/features/platform-admin/components/PlatformSidebar.tsx`

## Route Inventory

| Route | Wrapper file | Primary screen entry | Owning feature | Doc status |
| --- | --- | --- | --- | --- |
| `/platform` | `apps/web-vite/app/app/(platform)/platform/page.tsx` | `apps/web-vite/app/features/platform-admin/pages/PlatformOverviewPage.tsx` | platform-admin | documented |
| `/platform/hospitals` | `apps/web-vite/app/app/(platform)/platform/hospitals/page.tsx` | `apps/web-vite/app/features/platform-admin/pages/HospitalsPage.tsx` | platform-admin | documented |
| `/platform/hospitals/[id]` | `apps/web-vite/app/app/(platform)/platform/hospitals/[id]/page.tsx` | `apps/web-vite/app/features/platform-admin/pages/HospitalDetailPage.tsx` | platform-admin | documented |
| `/platform/users` | `apps/web-vite/app/app/(platform)/platform/users/page.tsx` | `apps/web-vite/app/features/platform-admin/pages/UsersPage.tsx` | platform-admin | documented |
| `/platform/settings` | `apps/web-vite/app/app/(platform)/platform/settings/page.tsx` | `apps/web-vite/app/features/platform-admin/pages/PlatformSettingsPage.tsx` | platform-admin | documented |

## Shell Exception

Platform is not a `UniversalLayout` persona.

It uses:

- `SidebarProvider`
- `PlatformSidebar`
- `SidebarInset`

Document platform separately from the four operational personas.

## Screen Docs

- [`overview.md`](./overview.md)
- [`hospitals.md`](./hospitals.md)
- [`hospital-detail.md`](./hospital-detail.md)
- [`users.md`](./users.md)
- [`settings.md`](./settings.md)
