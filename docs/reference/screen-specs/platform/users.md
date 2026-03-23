# Platform Users

- Route: `/platform/users`
- Route group: `(platform)`
- Wrapper file: `apps/web/src/app/(platform)/platform/users/page.tsx`
- Primary screen entry: `apps/web/src/features/platform-admin/pages/UsersPage.tsx`
- Layout shell: `PlatformLayout`

## Purpose

Cross-tenant user listing with search and pagination.

## Supporting Components

- `apps/web/src/features/platform-admin/components/UserTable.tsx`
- `apps/web/src/features/platform-admin/hooks/useAllUsers.ts`

## Implementation Notes

- search and pagination state are local to `UsersPage.tsx`
- current page size is defined inside the feature page component

## Related Docs

- [`./hospital-detail.md`](./hospital-detail.md)
