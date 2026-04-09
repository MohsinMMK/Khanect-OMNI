# Platform Users

- Route: `/platform/users`
- Route group: `_platform`
- Wrapper file: `apps/web-vite/src/routes/_platform/platform/users/page.lazy.tsx`
- Primary screen entry: `apps/web-vite/src/components/platform/pages/UsersPage.tsx`
- Layout shell: `PlatformLayout`

## Purpose

Cross-tenant user listing with search and pagination.

## Supporting Components

- `apps/web-vite/src/components/platform/components/UserTable.tsx`
- `apps/web-vite/src/components/platform/hooks/useAllUsers.ts`

## Implementation Notes

- search and pagination state are local to `UsersPage.tsx`
- current page size is defined inside the feature page component

## Related Docs

- [`./hospital-detail.md`](./hospital-detail.md)
