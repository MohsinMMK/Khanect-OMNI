---
plan: 16-02
phase: 16
wave: 2
status: completed
completed_at: "2026-03-19T22:35:00+05:30"
duration: 30min
commit: 3b028997f
requirements: [BILL-05]
---

# Summary: 16-02 — Patient Self-Read Billing

## Objective
Enable patients to view their own billing information (invoices, payments) in the mobile app.

## What Was Done

### 1. Billing Service (apps/web/src/lib/mobile/billing/service.ts)
Created `getPatientBillingSummary()` function:
- **Self-read enforcement**: Validates `selfPatientId === patientId`
- **Authorization**: Uses OpenFGA authorization check
- **Data fetching**: Queries invoices and payments from Supabase
- **Summary narrative**: Builds explanatory billing summary text
- **Audit logging**: Logs billing access events

Key features:
- Converts paisa to rupees for display
- Calculates total invoiced, total paid, current balance
- Formats currency using Intl.NumberFormat
- Includes disclaimer about contacting billing department for questions

### 2. API Schemas (packages/api-client/src/schemas.ts)
Added billing schemas:
- `invoiceStatusSchema` — enum of invoice statuses
- `paymentStatusSchema` — enum of payment statuses  
- `paymentMethodSchema` — enum of payment methods (cash, card, upi, etc.)
- `mobilePatientBillingSummaryInputSchema` — input validation
- `mobileInvoiceSchema` — invoice structure
- `mobilePaymentSchema` — payment structure
- `mobileBillingSummarySchema` — full billing summary
- `mobilePatientBillingSummaryResponseSchema` — response wrapper

### 3. Mobile Contract (packages/api-client/src/mobile-contract.ts)
Added billing types and router entry:
- Reused schemas from schemas.ts
- Added `billingSummary` query to patients router
- Proper type inference for request/response

### 4. tRPC Router (apps/web/src/server/trpc/routers/mobile.ts)
Added `billingSummary` endpoint:
- Uses `patientSelfProcedure` for authentication
- Calls `getPatientBillingSummary` service
- Returns properly typed response

### 5. Service Tests (apps/web/src/lib/mobile/billing/service.test.ts)
Created 5 comprehensive tests:
- ✓ Returns billing summary for self-read
- ✓ Blocks access to other patients' billing
- ✓ Blocks access when selfPatientId is null
- ✓ Throws when authorization is denied
- ✓ Handles empty invoices and payments

## Verification
- TypeScript check (api-client): PASS
- TypeScript check (web): PASS
- Unit tests: 5/5 PASS

## Role Access Matrix

| Role | Self-Read Billing | Notes |
|------|-------------------|-------|
| Patient | ✅ YES | Can view own invoices, payments, balance |
| Staff | ❌ N/A | Uses staff workflow (Wave 3) |
| Admin | ❌ N/A | Uses staff workflow (Wave 3) |

## API Usage

```typescript
// Patient mobile app calls:
const { data } = await trpc.mobile.patients.billingSummary.query({ id: patientId })

// Returns:
{
  patient_id: string
  display_name: string
  current_balance: number (paisa)
  total_invoiced: number (paisa)
  total_paid: number (paisa)
  invoices: Invoice[]
  payments: Payment[]
  summary: string (explanatory narrative)
  disclaimer: string
}
```

## Files Modified
- `apps/web/src/lib/mobile/billing/service.ts` (new)
- `apps/web/src/lib/mobile/billing/service.test.ts` (new)
- `apps/web/src/server/trpc/routers/mobile.ts`
- `packages/api-client/src/schemas.ts`
- `packages/api-client/src/mobile-contract.ts`

## Next
Wave 3 (16-03): Staff Billing Workflow — Staff/Admin billing copilot sidebar.
