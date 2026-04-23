# Platform Hospital Detail

- Route: `/platform/hospitals/$id`
- Route group: `_platform`
- Route file: `apps/web-vite/app/routes/_platform.platform.hospitals.$id.lazy.tsx`
- Primary component: inline `PlatformHospitalDetailPage`
- Layout shell: `PlatformShell`

## Purpose

Detail route for a single hospital, including hospital status and user listing.

## Composition

- Back button → `/platform/hospitals`
- Hospital name + active/inactive badge + slug
- Deactivate/Activate and Edit buttons (placeholder actions)
- 3 stat cards: Plan Type, Users, Created date
- Hospital Users section with `PlatformHospitalUsersTable`
- "Add User" button (placeholder)

## Key Dependencies

- `apps/web-vite/app/components/tables/platform-hospital-users-table.tsx` — `PlatformHospitalUsersTable`
- `apps/web-vite/app/lib/server-fns/platform.ts` — `platformHospitalDetailQueryOptions`
- `apps/web-vite/app/components/shell/ContentSkeleton.tsx` — pending state

## Related Docs

- [`./hospitals.md`](./hospitals.md)
- [`./users.md`](./users.md)
