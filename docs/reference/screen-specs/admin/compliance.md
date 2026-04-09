# Admin Compliance

- Route: `/compliance`
- Route group: `_authenticated._admin`
- Wrapper file: `apps/web-vite/src/routes/_authenticated._admin.compliance.lazy.tsx`
- Primary screen entry: `apps/web-vite/src/components/compliance/ComplianceDashboard.tsx`
- Layout shell: page wraps `AdminSidebar` shell directly

## Purpose

Admin compliance dashboard for DPDP, ABDM, consent, and related compliance monitoring.

## Key Dependencies

- `apps/web-vite/src/components/compliance/ComplianceDashboard.tsx`
- `apps/web-vite/src/components/compliance/*`

## Implementation Notes

- this page is an implementation exception because it wraps the admin shell in the page file instead of relying solely on the layout route
- treat the wrapper as authoritative until the route is normalized to the standard layout pattern
- compliance UI already participates in the semantic-token cleanup and should not use hardcoded Tailwind accent palettes

## Related Docs

- [`../../color-and-theme/README.md`](../../color-and-theme/README.md)
- [`./README.md`](./README.md)
