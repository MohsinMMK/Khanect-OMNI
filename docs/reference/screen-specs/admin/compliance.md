# Admin Compliance

- Route: `/compliance`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._admin.compliance.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._admin.compliance.lazy.tsx` (inline `CompliancePage`)
- Primary screen entry: Inline `CompliancePage`
- Layout shell: page wraps `AdminSidebar` shell directly

## Purpose

Admin compliance dashboard for DPDP, ABDM, consent, and related compliance monitoring.

## Composition

The compliance page is defined **inline** in the lazy route file. It includes:

- Page header: "Compliance" with subtitle "Monitor DPDP and ABDM compliance"
- Loading state card
- Warning alert (when present)
- Empty state when no compliance items exist
- Compliance item list with title, status badge, category, last checked date, and due date

### Status Badge Variants
- `compliant` → `secondary`
- `non_compliant` → `destructive`
- `in_progress` / other → `outline`

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._admin.compliance.lazy.tsx` | Inline `CompliancePage` component |
| `apps/web-vite/app/lib/server-fns/compliance.ts` | `complianceListQueryOptions` |
| `apps/web-vite/app/components/shell/ContentSkeleton.tsx` | Pending skeleton |
| `@khanect/ui` components: `Alert`, `AlertDescription`, `Badge`, `Card`, `CardContent` |

### Other Compliance Components (not used by main route)
- `apps/web-vite/app/components/compliance/AnonymizationManager.tsx`
- `apps/web-vite/app/components/compliance/AuditLogViewer.tsx`
- `apps/web-vite/app/components/compliance/ConsentManager.tsx`

## Implementation Notes

- **The compliance route defines its page component inline** — there is no `ComplianceDashboard.tsx` in `components/compliance/`
- This page is an implementation exception because it wraps the admin shell in the page file instead of relying solely on the layout route
- The `components/compliance/` directory contains `AnonymizationManager`, `AuditLogViewer`, and `ConsentManager` but these are not imported by the main compliance route
- Compliance UI already participates in the semantic-token cleanup and should not use hardcoded Tailwind accent palettes

## Related Docs

- [`../../color-and-theme/README.md`](../../color-and-theme/README.md)
- [`./README.md`](./README.md)
