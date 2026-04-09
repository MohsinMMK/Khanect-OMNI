# Platform Hospital Detail

- Route: `/platform/hospitals/[id]`
- Route group: `_platform`
- Wrapper file: `apps/web-vite/src/routes/_platform/platform/hospitals/$id/page.lazy.tsx`
- Primary screen entry: `apps/web-vite/src/components/platform/pages/HospitalDetailPage.tsx`
- Layout shell: `PlatformLayout`

## Purpose

Detail route for a single hospital, including hospital status and user listing.

## Supporting Components

- `apps/web-vite/src/components/platform/components/HospitalStatusBadge.tsx`
- `apps/web-vite/src/components/platform/components/UserTable.tsx`
- `apps/web-vite/src/lib/trpc/client.ts`

## Implementation Notes

- the feature page resolves the dynamic route param from `paramsPromise`
- data fetching is route-specific and not abstracted into a shared page-content wrapper

## Related Docs

- [`./hospitals.md`](./hospitals.md)
- [`./users.md`](./users.md)
