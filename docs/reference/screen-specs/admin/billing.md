# Admin Billing

- Route: `/billing`
- Route group: `_authenticated._admin`
- Wrapper file: `apps/web-vite/app/routes/_authenticated._admin.billing.lazy.tsx`
- Primary screen entry: `apps/web-vite/app/components/billing/BillingPage.tsx`
- Layout shell: `AdminSidebar` shell

## Purpose

Admin billing workspace for invoice review, revenue summaries, and transaction tracking.

## Key Dependencies

- `apps/web-vite/app/components/billing/BillingStatCard.tsx`
- `apps/web-vite/app/components/billing/InvoiceTable.tsx`
- `apps/web-vite/app/components/billing/RevenueDonut.tsx`
- `apps/web-vite/app/components/billing/LatestTransactions.tsx`
- `apps/web-vite/app/components/billing/WaitingBills.tsx`

## Implementation Notes

- the billing route is feature-backed by a single page component rather than several page-content files
- the right drawer rail is still present because the admin shell renders it globally
- billing-specific copilot behavior lives in `RightSidebarDrawer.tsx` and `StaffBillingCopilotSidebar.tsx`

## Related Docs

- [`./staff.md`](./staff.md)
- [`../../components/README.md`](../../components/README.md)
