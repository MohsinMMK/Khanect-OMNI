# Admin Billing

- Route: `/billing`
- Route group: `(dashboard)`
- Wrapper file: `apps/web/src/app/(dashboard)/billing/page.tsx`
- Primary screen entry: `apps/web/src/features/billing/components/BillingPage.tsx`
- Layout shell: `UniversalLayout persona="admin"`

## Purpose

Admin billing workspace for invoice review, revenue summaries, and transaction tracking.

## Key Dependencies

- `apps/web/src/features/billing/components/BillingStatCard.tsx`
- `apps/web/src/features/billing/components/InvoiceTable.tsx`
- `apps/web/src/features/billing/components/RevenueDonut.tsx`
- `apps/web/src/features/billing/components/LatestTransactions.tsx`
- `apps/web/src/features/billing/components/WaitingBills.tsx`

## Implementation Notes

- the billing route is feature-backed by a single page component rather than several page-content files
- the right drawer rail is still present because the admin shell renders it globally
- billing-specific copilot behavior lives in `RightSidebarDrawer.tsx` and `StaffBillingCopilotSidebar.tsx`

## Related Docs

- [`./staff.md`](./staff.md)
- [`../../components/README.md`](../../components/README.md)
