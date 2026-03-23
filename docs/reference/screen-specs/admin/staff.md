# Admin Staff

- Route: `/staff`
- Route group: `(dashboard)`
- Wrapper file: `apps/web/src/app/(dashboard)/staff/page.tsx`
- Primary screen entry: `apps/web/src/features/staff/components/StaffPageContent.tsx`
- Layout shell: `UniversalLayout persona="admin"`

## Purpose

Admin staff workspace for clinical and general personnel management.

## Key Dependencies

- `apps/web/src/features/staff/components/StaffPageContent.tsx`
- `apps/web/src/features/staff/components/StaffBillingCopilotSidebar.tsx`

## Implementation Notes

- current screen centers on `StaffPageContent` rather than several route-local sections
- the staff route is the main admin entry point for employee tables, filters, and creation flows
- billing copilot UI is related but lives in the shared right-drawer system, not directly in the staff route body

## Related Docs

- [`./billing.md`](./billing.md)
- [`./components/staff-billing-copilot.md`](./components/staff-billing-copilot.md)
