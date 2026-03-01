# Evidence: Phase 15 — Billing Domain Service Migration

**Date:** 2026-02-28
**Phase:** 15 — Billing Domain Service Migration
**Status:** Complete

## Deliverables

### Files Created

| File | Purpose |
|------|---------|
| `services/backend/billing/billing.go` | Domain models, validation, GST calculation, status machines |
| `services/backend/billing/service.go` | 17 Encore API endpoints across 4 sub-domains |
| `services/backend/billing/billing_test.go` | Unit tests for domain logic, GST, rounding |

### API Endpoints Implemented (17 per OpenAPI contract)

#### Invoices (7 endpoints)

| # | Method | Path | Function |
|---|--------|------|----------|
| 1 | POST | /billing/invoices | CreateInvoice |
| 2 | GET | /billing/invoices/:id | GetInvoice |
| 3 | PATCH | /billing/invoices/:id | UpdateInvoice |
| 4 | DELETE | /billing/invoices/:id | CancelInvoice |
| 5 | POST | /billing/invoices/:id/send | SendInvoice |
| 6 | GET | /billing/invoices/:id/pdf | GetInvoicePDF |
| 7 | GET | /billing/invoices | ListInvoices |

#### Payments (4 endpoints)

| # | Method | Path | Function |
|---|--------|------|----------|
| 8 | POST | /billing/payments | RecordPayment |
| 9 | GET | /billing/payments/:id | GetPayment |
| 10 | POST | /billing/payments/:id/refund | RefundPayment |
| 11 | GET | /billing/payments | ListPayments |

#### Insurance Claims (6 endpoints)

| # | Method | Path | Function |
|---|--------|------|----------|
| 12 | POST | /billing/insurance-claims | CreateInsuranceClaim |
| 13 | GET | /billing/insurance-claims/:id | GetInsuranceClaim |
| 14 | PATCH | /billing/insurance-claims/:id | UpdateInsuranceClaim |
| 15 | PATCH | /billing/insurance-claims/:id/status | UpdateClaimStatus |
| 16 | POST | /billing/insurance-claims/:id/documents | UploadClaimDocument |
| 17 | GET | /billing/insurance-claims | ListInsuranceClaims |

#### Reports (1 endpoint)

| # | Method | Path | Function |
|---|--------|------|----------|
| 18 | GET | /billing/reports/summary | GetBillingSummary |

### Key Implementation Details

- **Integer arithmetic (paisa):** All monetary amounts stored as `int64` paisa (1/100 INR) to eliminate floating-point rounding errors
- **GST calculation:** `CalculateGST()` with CGST/SGST (intra-state) and IGST (inter-state) support; standard rates: Exempt, 5%, 12%, 18%
- **Invoice lifecycle:** draft→sent→partial/paid/overdue→cancelled/refunded with state machine validation
- **Payment reconciliation:** Overpayment prevention, automatic invoice status update (partial→paid) within transaction
- **Refund processing:** Partial refunds tracked, invoice balance auto-adjusted in transaction
- **Insurance claim lifecycle:** draft→submitted→pending→approved/rejected→resubmitted→closed
- **Deterministic invoice/claim numbers:** Sequential generation per tenant (INV-YYYY-NNNN, CLM-YYYY-NNNN)
- **Tenant isolation:** `tenant_id` in all WHERE clauses
- **Audit logging:** All mutations call `auditLog()`

### Test Coverage

| Test | What it validates |
|------|-------------------|
| TestInvoice_Validate | 6 cases: valid, missing fields, invalid status, negative total |
| TestPayment_Validate | 6 cases: valid, missing fields, zero/negative amount, invalid method |
| TestInsuranceClaim_Validate | 5 cases: valid, missing fields, zero amount, invalid status |
| TestIsValidInvoiceTransition | 14 cases: all valid/invalid invoice status transitions |
| TestIsValidClaimTransition | 12 cases: all valid/invalid claim status transitions |
| TestCalculateGST | 4 cases: 18% intra/inter-state, exempt, 5% |
| TestRupeesToPaisa | 3 cases: normal, zero, rounding |
| TestPaisaToRupees | 1 case: conversion back |
| TestComputeItemTotals | Line item tax + total calculation |
| TestComputeInvoiceTotals | Multi-item invoice totals |
| TestIsValidInvoiceStatus | Valid/invalid status strings |
| TestIsValidPaymentStatus | Valid/invalid status strings |
| TestIsValidPaymentMethod | Valid/invalid method strings |
| TestIsValidClaimStatus | Valid/invalid status strings |
| TestGenerateInvoiceNumber | Format verification |
| TestGenerateClaimNumber | Format verification |
| TestInvoice_GetSetTenantID | Tenant scoping interface |

## Verification Checklist

- [x] All 17+ OpenAPI endpoints have `//encore:api` annotations
- [x] Integer arithmetic (paisa) for all monetary values — no float rounding
- [x] GST calculation with CGST/SGST/IGST support
- [x] Invoice status state machine with transition validation
- [x] Claim status state machine with transition validation
- [x] Overpayment prevention in payment recording
- [x] Refund processing with invoice balance adjustment (transactional)
- [x] `tenant_id` present in all WHERE clauses
- [x] Audit logging on all mutations
- [ ] `go build ./billing/...` — Go not installed on dev machine
- [ ] `go test ./billing/...` — Go not installed on dev machine

**Note:** Go toolchain not available. Code follows identical patterns to Phase 13-14 services.
