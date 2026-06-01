# Graph Report - apps/web-vite/app/components/billing/**/*  (2026-06-02)

## Corpus Check
- 8 files · ~4,320 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 48 nodes · 68 edges · 6 communities
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-billing 0|components-billing 0]]
- [[_COMMUNITY_components-billing 1|components-billing 1]]
- [[_COMMUNITY_components-billing 2|components-billing 2]]
- [[_COMMUNITY_components-billing 3|components-billing 3]]
- [[_COMMUNITY_components-billing 4|components-billing 4]]
- [[_COMMUNITY_components-billing 5|components-billing 5]]

## God Nodes (most connected - your core abstractions)
1. `Invoice` - 10 edges
2. `ExpandableInvoiceRow()` - 6 edges
3. `PaymentSuccessDialog()` - 4 edges
4. `PaymentSheet()` - 3 edges
5. `BillingTableProps` - 2 edges
6. `formatAmount()` - 2 edges
7. `formatDate()` - 2 edges
8. `getPaymentStatus()` - 2 edges
9. `getInitials()` - 2 edges
10. `InvoicePdfButtonProps` - 2 edges

## Surprising Connections (you probably didn't know these)
- `PaymentSuccessDialogProps` --references--> `Invoice`  [EXTRACTED]
  PaymentSuccessDialog.tsx → ExpandableInvoiceRow.tsx
- `BillingTableProps` --references--> `Invoice`  [EXTRACTED]
  BillingTable.tsx → ExpandableInvoiceRow.tsx
- `InvoicePdfButtonProps` --references--> `Invoice`  [EXTRACTED]
  InvoicePdfButton.tsx → ExpandableInvoiceRow.tsx
- `PaymentSheetProps` --references--> `Invoice`  [EXTRACTED]
  PaymentSheet.tsx → ExpandableInvoiceRow.tsx

## Import Cycles
- None detected.

## Communities (6 total, 0 thin omitted)

### Community 0 - "components-billing 0"
Cohesion: 0.29
Nodes (6): BillingTableProps, DateFilter, Invoice, InvoicePdfButton(), InvoicePdfButtonProps, PaymentSheetProps

### Community 1 - "components-billing 1"
Cohesion: 0.24
Nodes (8): Account, ACCOUNTS, formatAmount(), PAYMENT_METHODS, PaymentMethod, PaymentSheet(), PaymentStep, mockInvoice

### Community 2 - "components-billing 2"
Cohesion: 0.22
Nodes (5): DateFilter, dateFilterLabel, methodLabels, methodTones, PaymentLedgerTableProps

### Community 3 - "components-billing 3"
Cohesion: 0.39
Nodes (7): ExpandableInvoiceRow(), ExpandableInvoiceRowProps, formatAmount(), formatDate(), getInitials(), getPaymentStatus(), InvoiceItem

### Community 4 - "components-billing 4"
Cohesion: 0.53
Nodes (5): formatAmount(), getMethodIcon(), getMethodName(), PaymentSuccessDialog(), PaymentSuccessDialogProps

### Community 5 - "components-billing 5"
Cohesion: 0.50
Nodes (3): formatCurrency(), StatCard(), StatsCardsProps

## Knowledge Gaps
- **15 isolated node(s):** `DateFilter`, `InvoiceItem`, `ExpandableInvoiceRowProps`, `PaymentLedgerTableProps`, `methodLabels` (+10 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Invoice` connect `components-billing 0` to `components-billing 1`, `components-billing 3`, `components-billing 4`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **Why does `ExpandableInvoiceRow()` connect `components-billing 3` to `components-billing 0`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **What connects `DateFilter`, `InvoiceItem`, `ExpandableInvoiceRowProps` to the rest of the system?**
  _15 weakly-connected nodes found - possible documentation gaps or missing edges._