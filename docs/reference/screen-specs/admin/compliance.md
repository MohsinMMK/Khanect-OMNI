# Admin Compliance

- Route: `/compliance`
- Route group: `(dashboard)`
- Wrapper file: `apps/web/src/app/(dashboard)/compliance/page.tsx`
- Primary screen entry: `apps/web/src/features/compliance/components/ComplianceDashboard.tsx`
- Layout shell: page wraps `UniversalLayout persona="admin"` directly

## Purpose

Admin compliance dashboard for DPDP, ABDM, consent, and related compliance monitoring.

## Key Dependencies

- `apps/web/src/features/compliance/components/ComplianceDashboard.tsx`
- `apps/web/src/features/compliance/components/*`

## Implementation Notes

- this page is an implementation exception because it wraps `UniversalLayout` in the page file instead of relying solely on `(dashboard)/layout.tsx`
- treat the wrapper as authoritative until the route is normalized to the standard layout pattern
- compliance UI already participates in the semantic-token cleanup and should not use hardcoded Tailwind accent palettes

## Related Docs

- [`../../color-and-theme/README.md`](../../color-and-theme/README.md)
- [`./README.md`](./README.md)
