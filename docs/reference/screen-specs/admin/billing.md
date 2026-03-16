# Admin Billing Screen Specification

> **Route:** `/billing`  
> **Layout:** `UniversalLayout persona="admin"`  
> **RightSidebar:** No  
> **Last Updated:** 2026-03-16

---

## Overview

Comprehensive billing dashboard for managing invoices, transactions, revenue analytics, and payment status. Features donut charts, data tables, and statistical cards.

---

## Architecture

```
BillingPage
├── PageHeader (title: "Billing & Invoices")
├── Stats Grid (4-column on desktop)
│   ├── RevenueStatCard
│   ├── PendingStatCard
│   ├── OverdueStatCard
│   └── CollectionRateCard
├── Main Content Grid
│   ├── Left Column (2/3 width)
│   │   ├── InvoiceTable
│   │   └── WaitingBills
│   └── Right Column (1/3 width)
│       ├── RevenueDonut
│       └── LatestTransactions
```

---

## File Map

| Component | File Path |
|-----------|-----------|
| `BillingPage` | `src/features/billing/components/BillingPage.tsx` |
| `BillingStatCard` | `src/features/billing/components/BillingStatCard.tsx` |
| `InvoiceTable` | `src/features/billing/components/InvoiceTable.tsx` |
| `LatestTransactions` | `src/features/billing/components/LatestTransactions.tsx` |
| `RevenueDonut` | `src/features/billing/components/RevenueDonut.tsx` |
| `WaitingBills` | `src/features/billing/components/WaitingBills.tsx` |

---

## Layout Specifications

### Stats Grid

```tsx
<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
  {/* Stat cards */}
</div>
```

| Breakpoint | Columns |
|------------|---------|
| Mobile | 1 |
| Tablet | 2 |
| Desktop | 4 |

### BillingStatCard

```tsx
<Card className="bg-card border-border">
  <CardHeader className="pb-2">
    <div className="flex items-center justify-between">
      <CardTitle className="text-sm font-medium text-muted-foreground">
        {title}
      </CardTitle>
      <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
    </div>
  </CardHeader>
  <CardContent>
    <div className="text-2xl font-bold">{value}</div>
    <p className="text-xs text-muted-foreground">{trend}</p>
  </CardContent>
</Card>
```

| Property | Example Value |
|----------|---------------|
| Title | "Total Revenue" |
| Value | "₹12,45,000" |
| Trend | "+12% from last month" |
| Icon | `IndianRupee`, `Clock`, `AlertCircle`, `TrendingUp` |

### Main Content Grid

```tsx
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
  {/* Left column - 2/3 */}
  <div className="lg:col-span-2 space-y-6">
    <InvoiceTable />
    <WaitingBills />
  </div>
  
  {/* Right column - 1/3 */}
  <div className="space-y-6">
    <RevenueDonut />
    <LatestTransactions />
  </div>
</div>
```

---

## Components

### InvoiceTable

| Column | Description |
|--------|-------------|
| Invoice # | Unique identifier |
| Patient | Name with avatar |
| Date | Issued date |
| Amount | Total amount |
| Status | Paid/Pending/Overdue badge |
| Actions | View, Download, Remind |

**Status Badges:**
| Status | Style |
|--------|-------|
| Paid | `bg-success/15 text-success` |
| Pending | `bg-warning/15 text-warning` |
| Overdue | `bg-destructive/15 text-destructive` |

### RevenueDonut

| Property | Value |
|----------|-------|
| Type | Donut chart |
| Data | Revenue by category |
| Categories | Consultations, Procedures, Pharmacy, Lab |
| Colors | `--chart-1` to `--chart-4` |
| Center | Total revenue value |

### LatestTransactions

| Element | Description |
|---------|-------------|
| List | Vertical stack |
| Item | Icon + description + amount + time |
| Amount | Green for credit, red for debit |
| Scroll | Max height with overflow |

### WaitingBills

| Property | Description |
|----------|-------------|
| Table | Compact rows |
| Columns | Patient, Amount, Due Date |
| Highlight | Overdue in red |
| Action | Quick pay button |

---

## Card Styling

### Standard Card

```tsx
<Card className="bg-card border-border shadow-sm">
  <CardHeader>
    <CardTitle className="text-lg font-semibold">{title}</CardTitle>
    <CardDescription>{description}</CardDescription>
  </CardHeader>
  <CardContent>
    {/* Content */}
  </CardContent>
</Card>
```

---

## Color Tokens

| Token | Usage |
|-------|-------|
| `bg-card` | Card backgrounds |
| `bg-muted` | Icon containers |
| `bg-success` | Paid status, positive trends |
| `bg-warning` | Pending status |
| `bg-destructive` | Overdue status, negative trends |
| `--chart-1` to `--chart-4` | Donut segments |

---

## Data Structure

```typescript
interface Invoice {
  id: string;
  invoiceNumber: string;
  patientId: string;
  patientName: string;
  amount: number;
  status: 'paid' | 'pending' | 'overdue';
  issuedAt: Date;
  dueAt: Date;
  paidAt?: Date;
}

interface Transaction {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  timestamp: Date;
}
```

---

## Responsive Behavior

| Breakpoint | Layout |
|------------|--------|
| Desktop (>=1024px) | 4-col stats, 2:1 main grid |
| Tablet (>=768px) | 2-col stats, stacked main |
| Mobile | 1-col everything |

---

## Related Files

| File | Purpose |
|------|---------|
| `BillingPage.tsx` | Main page |
| `BillingStatCard.tsx` | Stat card component |
| `InvoiceTable.tsx` | Invoice data table |
| `RevenueDonut.tsx` | Revenue chart |
| `LatestTransactions.tsx` | Transaction list |
| `WaitingBills.tsx` | Pending bills table |

---

## Modification Checklist

- [ ] Maintain 4-column stats on desktop
- [ ] Use semantic colors for status badges
- [ ] Currency formatting (Indian Rupee)
- [ ] Verify donut chart uses --chart-* variables
- [ ] Test responsive stacking
- [ ] Run `pnpm nx run web:build` to verify
