# Graph Report - services/backend/billing/**/*  (2026-06-02)

## Corpus Check
- 21 files · ~14,713 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 268 nodes · 545 edges · 11 communities
- Extraction: 81% EXTRACTED · 19% INFERRED · 0% AMBIGUOUS · INFERRED: 101 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-billing 0|backend-billing 0]]
- [[_COMMUNITY_backend-billing 1|backend-billing 1]]
- [[_COMMUNITY_backend-billing 2|backend-billing 2]]
- [[_COMMUNITY_backend-billing 3|backend-billing 3]]
- [[_COMMUNITY_backend-billing 4|backend-billing 4]]
- [[_COMMUNITY_backend-billing 5|backend-billing 5]]
- [[_COMMUNITY_backend-billing 6|backend-billing 6]]
- [[_COMMUNITY_backend-billing 7|backend-billing 7]]
- [[_COMMUNITY_backend-billing 8|backend-billing 8]]
- [[_COMMUNITY_backend-billing 9|backend-billing 9]]

## God Nodes (most connected - your core abstractions)
1. `initService()` - 31 edges
2. `testContext()` - 27 edges
3. `T` - 27 edges
4. `requireTenant()` - 22 edges
5. `Context` - 19 edges
6. `T` - 17 edges
7. `mustCreateInvoice()` - 17 edges
8. `RupeesToPaisa()` - 13 edges
9. `getUserID()` - 13 edges
10. `Service` - 11 edges

## Surprising Connections (you probably didn't know these)
- `TestIsValidInvoiceStatus()` --calls--> `IsValidInvoiceStatus()`  [INFERRED]
  billing_test.go → billing.go
- `TestIsValidInvoiceTransition()` --calls--> `IsValidInvoiceTransition()`  [INFERRED]
  billing_test.go → billing.go
- `TestIsValidPaymentStatus()` --calls--> `IsValidPaymentStatus()`  [INFERRED]
  billing_test.go → billing.go
- `TestIsValidPaymentMethod()` --calls--> `IsValidPaymentMethod()`  [INFERRED]
  billing_test.go → billing.go
- `TestIsValidClaimStatus()` --calls--> `IsValidClaimStatus()`  [INFERRED]
  billing_test.go → billing.go

## Import Cycles
- None detected.

## Communities (11 total, 0 thin omitted)

### Community 0 - "backend-billing 0"
Cohesion: 0.07
Nodes (38): IsValidInvoiceTransition(), RupeesToPaisa(), Service, ClaimDocument, ClaimListCriteria, ClaimListResponse, Context, CreateInsuranceClaimRequest (+30 more)

### Community 1 - "backend-billing 1"
Cohesion: 0.05
Nodes (49): BillingSummaryReport, BillingSummaryRequest, CalculateGST(), CancelInvoiceRequest, ClaimDocument, ClaimListCriteria, ClaimListResponse, ClaimStatus (+41 more)

### Community 2 - "backend-billing 2"
Cohesion: 0.07
Nodes (46): Interface, CancelInvoice(), CreateInsuranceClaim(), CreateInvoice(), GetBillingSummary(), GetInsuranceClaim(), GetInvoice(), GetInvoicePDF() (+38 more)

### Community 3 - "backend-billing 3"
Cohesion: 0.20
Nodes (36): PaisaToRupees(), initService(), Context, CreateInvoiceItemRequest, Invoice, Service, T, mustCreateInvoice() (+28 more)

### Community 4 - "backend-billing 4"
Cohesion: 0.20
Nodes (18): T, TestCalculateGST(), TestComputeInvoiceTotals(), TestComputeItemTotals(), TestGenerateClaimNumber(), TestGenerateInvoiceNumber(), TestInsuranceClaim_Validate(), TestInvoice_GetSetTenantID() (+10 more)

### Community 5 - "backend-billing 5"
Cohesion: 0.20
Nodes (10): ExportBillingReport(), Service, BillingSummaryReport, BillingSummaryRequest, Context, Request, ResponseWriter, BillingSummaryToExcel() (+2 more)

### Community 6 - "backend-billing 6"
Cohesion: 0.20
Nodes (10): IsValidPaymentMethod(), PaymentMethod, Service, Context, CreatePaymentRequest, Payment, PaymentLedgerCriteria, PaymentLedgerResponse (+2 more)

### Community 7 - "backend-billing 7"
Cohesion: 0.32
Nodes (5): signedURLResponse, StorageClient, Client, Context, NewStorageClientFromEnv()

### Community 8 - "backend-billing 8"
Cohesion: 0.40
Nodes (4): GotenbergClient, Client, Context, NewGotenbergClientFromEnv()

### Community 9 - "backend-billing 9"
Cohesion: 0.40
Nodes (4): billingMiddleware(), Request, Next, Response

## Knowledge Gaps
- **81 isolated node(s):** `PaymentLedgerCriteria`, `CreateInvoiceItemRequest`, `CancelInvoiceRequest`, `SendInvoiceRequest`, `CreatePaymentRequest` (+76 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `initService()` connect `backend-billing 3` to `backend-billing 0`, `backend-billing 8`, `backend-billing 5`, `backend-billing 7`?**
  _High betweenness centrality (0.168) - this node is a cross-community bridge._
- **Why does `requireTenant()` connect `backend-billing 0` to `backend-billing 5`, `backend-billing 6`?**
  _High betweenness centrality (0.150) - this node is a cross-community bridge._
- **Why does `RupeesToPaisa()` connect `backend-billing 0` to `backend-billing 1`, `backend-billing 3`, `backend-billing 4`, `backend-billing 6`?**
  _High betweenness centrality (0.134) - this node is a cross-community bridge._
- **Are the 29 inferred relationships involving `initService()` (e.g. with `ExportBillingReport()` and `NewGotenbergClientFromEnv()`) actually correct?**
  _`initService()` has 29 INFERRED edges - model-reasoned connections that need verification._
- **Are the 19 inferred relationships involving `requireTenant()` (e.g. with `.CancelInvoice()` and `.CreateInsuranceClaim()`) actually correct?**
  _`requireTenant()` has 19 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PaymentLedgerCriteria`, `CreateInvoiceItemRequest`, `CancelInvoiceRequest` to the rest of the system?**
  _81 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `backend-billing 0` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._