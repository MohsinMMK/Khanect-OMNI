# Admin Billing

- Route: `/billing`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._admin.billing.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._admin.billing.lazy.tsx` (inline page component)
- Primary screen entries: Inline `BillingPage`, `PaymentLedgerTab`, `ClaimsTab`
- Layout shell: `AdminSidebar` shell

## Purpose

Admin billing workspace for invoice review, revenue summaries, payment ledger tracking, and insurance claims management.

## Composition

The billing page is defined **inline** in the lazy route file and consists of:

### Main Page (`BillingPage`)
- Page header: "Sales" with subtitle "Manage invoices and payments"
- `StatsCards` - Revenue and profit summary cards
- Tabbed interface with three tabs: **Bill**, **Payment Received**, **Claims**
- Error and warning alerts

### Tab: Bills
- `BillingTable` - Invoice list with payment actions
- `PaymentSheet` - Side sheet for recording payments
- `ExpandableInvoiceRow` - Expandable row component for invoice details

### Tab: Payment Received
- `PaymentLedgerTab` (inline helper component) - Fetches and displays payment ledger
- `PaymentLedgerTable` - Table of payment entries with export action

### Tab: Claims
- `ClaimsTab` (inline helper component) - Fetches and displays insurance claims
- `ClaimsTable` from `components/claims/` - List of insurance claims
- `CreateClaimSheet` from `components/claims/` - Form for creating new claims
- `ClaimDetailSheet` from `components/claims/` - Detail view for selected claim

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._admin.billing.lazy.tsx` | Inline `BillingPage`, `PaymentLedgerTab`, `ClaimsTab` |
| `apps/web-vite/app/components/billing/StatsCards.tsx` | Revenue/profit stat cards |
| `apps/web-vite/app/components/billing/BillingTable.tsx` | Invoice table with payment actions |
| `apps/web-vite/app/components/billing/PaymentSheet.tsx` | Payment recording side sheet |
| `apps/web-vite/app/components/billing/PaymentLedgerTable.tsx` | Payment ledger table |
| `apps/web-vite/app/components/billing/ExpandableInvoiceRow.tsx` | Expandable invoice row |
| `apps/web-vite/app/components/claims/ClaimsTable.tsx` | Insurance claims list |
| `apps/web-vite/app/components/claims/CreateClaimSheet.tsx` | New claim form sheet |
| `apps/web-vite/app/components/claims/ClaimDetailSheet.tsx` | Claim detail view sheet |
| `apps/web-vite/app/components/claims/ClaimStatusBadge.tsx` | Status badge for claims |
| `apps/web-vite/app/lib/server-fns/billing.ts` | Billing server functions and queries |
| `apps/web-vite/app/lib/server-fns/claims.ts` | Claims server functions and queries |

## Implementation Notes

- **The billing route defines its page component inline** — there is no separate `BillingPage.tsx` in `components/billing/`
- `BillingStatCard` → `StatsCards`; `InvoiceTable` → `BillingTable`
- `RevenueDonut`, `LatestTransactions`, and `WaitingBills` **do not exist** in the codebase
- Claims-related components live in `apps/web-vite/app/components/claims/`, not `components/billing/`
- The right drawer rail is still present because the admin shell renders it globally
- Billing-specific copilot behavior lives in `RightSidebarDrawer.tsx` and `StaffBillingCopilotSidebar.tsx`

## Related Docs

- [`./staff.md`](./staff.md)
- [`../../components/README.md`](../../components/README.md)
