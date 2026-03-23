# Platform Hospital Detail

- Route: `/platform/hospitals/[id]`
- Route group: `(platform)`
- Wrapper file: `apps/web/src/app/(platform)/platform/hospitals/[id]/page.tsx`
- Primary screen entry: `apps/web/src/features/platform-admin/pages/HospitalDetailPage.tsx`
- Layout shell: `PlatformLayout`

## Purpose

Detail route for a single hospital, including hospital status and user listing.

## Supporting Components

- `apps/web/src/features/platform-admin/components/HospitalStatusBadge.tsx`
- `apps/web/src/features/platform-admin/components/UserTable.tsx`
- `apps/web/src/lib/trpc/client.ts`

## Implementation Notes

- the feature page resolves the dynamic route param from `paramsPromise`
- data fetching is route-specific and not abstracted into a shared page-content wrapper

## Related Docs

- [`./hospitals.md`](./hospitals.md)
- [`./users.md`](./users.md)
