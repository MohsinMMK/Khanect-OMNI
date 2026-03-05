# Statistics & Reports Page Specification
Last Updated: 2026-02-26


> **Files:**
>
> - `src/features/statistics/` — Feature directory
> - `src/features/statistics/components/StatisticsHeader.tsx` — Header with title and export
> - `src/features/statistics/components/StatisticsTabs.tsx` — Tab navigation
> - `src/features/statistics/components/DepartmentFilter.tsx` — Department filter dropdown
> - `src/features/statistics/components/ExportToolsEnhanced.tsx` — Export actions
> - `src/features/statistics/components/mock-data.ts` — Mock data generators
>   **Tabs:**
> - `src/features/statistics/components/overview/OverviewTab.tsx`
> - `src/features/statistics/components/clinical/ClinicalTab.tsx`
> - `src/features/statistics/components/operations/OperationsTab.tsx`
> - `src/features/statistics/components/financial/FinancialTab.tsx`
>   **Route:** `/analytics`
>   **Last Updated:** February 2026

---

## Overview

A comprehensive analytics dashboard with 4 tabbed sections: Overview, Clinical, Operations, and Financial. Features KPI cards, Recharts visualizations, department filtering, and data export tools.

---

## Architecture

```
AnalyticsLayout
├── StatisticsHeader (title + DepartmentFilter + ExportToolsEnhanced)
├── StatisticsTabs (Overview | Clinical | Operations | Financial)
└── Active Tab Content
    ├── OverviewTab
    │   ├── KpiSummaryCards (4 KPI cards)
    │   ├── KeyTrendChart (area chart)
    │   └── DepartmentOverviewChart (bar chart)
    ├── ClinicalTab
    │   ├── PatientOutcomesCard (outcome metrics)
    │   ├── TreatmentSuccessCard (success rates)
    │   ├── DiagnosisTrendsChart (line chart)
    │   └── ReadmissionChart (bar chart)
    ├── OperationsTab
    │   ├── PatientFlowCard (flow metrics)
    │   ├── WaitTimesCard (wait time breakdown)
    │   ├── BedOccupancyChart (stacked area)
    │   └── DepartmentLoadChart (horizontal bars)
    └── FinancialTab
        ├── BillingSummaryCard (billing metrics)
        ├── InsuranceClaimsCard (claim status)
        ├── RevenueTrendChart (line chart)
        └── CostAnalysisChart (stacked bar)
```

---

## Route Integration

- Layout: `src/components/shared/layout/AnalyticsLayout.tsx`
- RightSidebar: **hidden** on `/analytics` route

---

## Tab Styling

**Active Tab:**

- `bg-foreground text-background rounded-full` (dark pill)

**Inactive Tab:**

- `text-muted-foreground hover:bg-muted rounded-full`

---

## KPI Cards (Overview)

### KpiSummaryCards Layout

```tsx
<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
```

### Card Shell

```
bg-card rounded-2xl border border-border p-5 shadow-sm
```

### Card Content

- Icon: In `bg-muted rounded-xl p-2` container
- Metric value: `text-2xl font-bold text-foreground`
- Label: `text-sm text-muted-foreground`
- Trend indicator: `text-emerald-500` (up) / `text-destructive` (down)

> **Note:** Trend arrows use `text-emerald-500` for positive and `text-destructive` for negative as semantic indicators. This is an intentional exception to the monochromatic rule for data readability.

---

## Chart Styling

### Recharts Configuration

- Grid: `strokeDasharray="3 3"` with `stroke="var(--border)"`
- Axis text: `fill="var(--muted-foreground)"`
- Chart colors: `var(--chart-1)` through `var(--chart-5)` CSS variables
- Tooltip: `bg-card border-border`

### Chart Card Shell

```
bg-card rounded-2xl border border-border p-5 shadow-sm
```

---

## Department Filter

- Dropdown with department options
- All Departments (default), Emergency, Cardiology, Pediatrics, Oncology, etc.
- Styled: `bg-card border border-border rounded-lg`

---

## Export Tools

- Export buttons: CSV, PDF, Print
- Styled: `bg-muted text-foreground hover:bg-muted/80 rounded-lg`

---

## Styling Rules

### Color Tokens

| Token                      | Usage                           |
| -------------------------- | ------------------------------- |
| `bg-card`                  | Card backgrounds                |
| `bg-background`            | Page background                 |
| `bg-muted`                 | Icon containers, export buttons |
| `border-border`            | All borders                     |
| `text-foreground`          | Primary text, metrics           |
| `text-muted-foreground`    | Labels, axis text               |
| `text-destructive`         | Negative trends                 |
| `--chart-1` to `--chart-5` | Chart colors                    |

### Data Visualization Colors

- Charts use CSS custom properties `--chart-*` for consistent theming
- Positive trends: `text-emerald-500` (semantic green)
- Negative trends: `text-destructive` (semantic red)

---

## Component File Map

### Overview

- `KpiSummaryCards.tsx` — 4 KPI metric cards with trend arrows
- `KeyTrendChart.tsx` — Main trend area chart (patient volume over time)
- `DepartmentOverviewChart.tsx` — Department comparison bar chart

### Clinical

- `PatientOutcomesCard.tsx` — Outcome distribution metrics
- `TreatmentSuccessCard.tsx` — Treatment success rate display
- `DiagnosisTrendsChart.tsx` — Diagnosis category trends over months
- `ReadmissionChart.tsx` — Readmission rates by department

### Operations

- `PatientFlowCard.tsx` — Patient admission/discharge flow metrics
- `WaitTimesCard.tsx` — Average wait times by department
- `BedOccupancyChart.tsx` — Bed utilization stacked area chart
- `DepartmentLoadChart.tsx` — Department load horizontal bar chart

### Financial

- `BillingSummaryCard.tsx` — Billing totals and outstanding amounts
- `InsuranceClaimsCard.tsx` — Claim status breakdown (approved/pending/denied)
- `RevenueTrendChart.tsx` — Revenue over time line chart
- `CostAnalysisChart.tsx` — Cost breakdown stacked bar chart

---

## Key Modifications History

1. **Semantic Token Migration**: Removed `bg-cream`, hardcoded accent colors
2. **Chart Color Variables**: Switched to `--chart-*` CSS variables
3. **Card Radius**: Standardized to `rounded-2xl` (16px)
4. **File Relocation (Feb 2026)**: Moved from `src/components/` to `src/features/statistics/`

---

## Modification Checklist

- [ ] Use semantic tokens and `--chart-*` variables for all colors
- [ ] Maintain responsive grid layouts (1/2/4 column breakpoints)
- [ ] Test department filter with all tabs
- [ ] Verify Recharts tooltip styling matches theme
- [ ] Export tools should generate appropriate formats
- [ ] Run `bun run build` to check for errors

