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

- `apps/web-vite/app/components/tables/platform-users-table.tsx` — `PlatformUsersTable`
- `apps/web-vite/app/components/shell/ContentSkeleton.tsx` — pending state

## Related Docs

- [`./hospital-detail.md`](./hospital-detail.md)
