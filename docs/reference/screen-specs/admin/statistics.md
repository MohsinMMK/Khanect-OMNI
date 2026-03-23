# Admin Statistics & Analytics Screen Specification

> **Route:** `/statistics`, `/analytics`  
> **Layout:** `UniversalLayout persona="admin"`  
> **RightSidebar:** No  
> **Last Updated:** 2026-03-23

---

## Overview

Comprehensive analytics dashboard with 4 tabbed sections: Overview, Clinical, Operations, and Financial. Features chart-token KPI cards, Recharts visualizations, department filtering, and data export tools.

---

## Architecture

```
AnalyticsLayout
├── StatisticsHeader
│   ├── Title ("Analytics & Reports")
│   ├── DepartmentFilter (dropdown)
│   └── ExportToolsEnhanced (CSV/PDF/Print)
├── StatisticsTabs
│   ├── Overview | Clinical | Operations | Financial
└── Active Tab Content
    ├── OverviewTab
    │   ├── KpiSummaryCards (4 KPI cards)
    │   ├── KeyTrendChart (area chart)
    │   └── DepartmentOverviewChart (bar chart)
    ├── ClinicalTab
    │   ├── PatientOutcomesCard
    │   ├── TreatmentSuccessCard
    │   ├── DiagnosisTrendsChart
    │   └── ReadmissionChart
    ├── OperationsTab
    │   ├── PatientFlowCard
    │   ├── WaitTimesCard
    │   ├── BedOccupancyChart
    │   └── DepartmentLoadChart
    └── FinancialTab
        ├── BillingSummaryCard
        ├── InsuranceClaimsCard
        ├── RevenueTrendChart
        └── CostAnalysisChart
```

---

## File Map

| Component | File Path |
|-----------|-----------|
| `AnalyticsLayout` | `src/components/shared/layout/AnalyticsLayout.tsx` |
| `StatisticsHeader` | `src/features/statistics/components/StatisticsHeader.tsx` |
| `StatisticsTabs` | `src/features/statistics/components/StatisticsTabs.tsx` |
| `DepartmentFilter` | `src/features/statistics/components/DepartmentFilter.tsx` |
| `ExportToolsEnhanced` | `src/features/statistics/components/ExportToolsEnhanced.tsx` |
| **Overview Tab** | `src/features/statistics/components/overview/` |
| `KpiSummaryCards` | `overview/KpiSummaryCards.tsx` |
| `KeyTrendChart` | `overview/KeyTrendChart.tsx` |
| `DepartmentOverviewChart` | `overview/DepartmentOverviewChart.tsx` |
| **Clinical Tab** | `src/features/statistics/components/clinical/` |
| `PatientOutcomesCard` | `clinical/PatientOutcomesCard.tsx` |
| `TreatmentSuccessCard` | `clinical/TreatmentSuccessCard.tsx` |
| `DiagnosisTrendsChart` | `clinical/DiagnosisTrendsChart.tsx` |
| `ReadmissionChart` | `clinical/ReadmissionChart.tsx` |
| **Operations Tab** | `src/features/statistics/components/operations/` |
| `PatientFlowCard` | `operations/PatientFlowCard.tsx` |
| `WaitTimesCard` | `operations/WaitTimesCard.tsx` |
| `BedOccupancyChart` | `operations/BedOccupancyChart.tsx` |
| `DepartmentLoadChart` | `operations/DepartmentLoadChart.tsx` |
| **Financial Tab** | `src/features/statistics/components/financial/` |
| `BillingSummaryCard` | `financial/BillingSummaryCard.tsx` |
| `InsuranceClaimsCard` | `financial/InsuranceClaimsCard.tsx` |
| `RevenueTrendChart` | `financial/RevenueTrendChart.tsx` |
| `CostAnalysisChart` | `financial/CostAnalysisChart.tsx` |

---

## Layout Specifications

### Header Layout

```tsx
<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
  <h1 className="text-2xl font-bold tracking-tight">Analytics & Reports</h1>
  <div className="flex items-center gap-2">
    <DepartmentFilter />
    <ExportToolsEnhanced />
  </div>
</div>
```

### Tab Navigation

| Tab | Icon | Description |
|-----|------|-------------|
| Overview | `BarChart3` | High-level KPIs and trends |
| Clinical | `Stethoscope` | Patient outcomes, diagnosis |
| Operations | `Activity` | Flow metrics, occupancy |
| Financial | `IndianRupee` | Revenue, costs, claims |

**Tab Styling:**
```tsx
// Active
"border-b-2 border-chart-1 text-foreground"

// Inactive
"text-foreground/60 hover:text-foreground"
```

---

## Tab Content Layouts

### OverviewTab

```tsx
<div className="space-y-6">
  {/* KPI Cards */}
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <KpiSummaryCards />
  </div>
  
  {/* Charts Row */}
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <KeyTrendChart />
    <DepartmentOverviewChart />
  </div>
</div>
```

### KPI Cards

| Metric | Card Tone | Trend Copy Tone |
|--------|-----------|-----------------|
| Total Patients | `bg-chart-2` | `text-foreground/60` |
| Revenue | `bg-chart-3` | `text-foreground/60` |
| Avg. Stay | `bg-chart-4` | `text-foreground/60` |
| Satisfaction | `bg-chart-1` | `text-foreground/60` |

**KPI Card Shell:**
```tsx
<Card className={`${kpi.bg} relative overflow-hidden rounded-2xl border-none`}>
  <CardContent className="p-5">
    <h3 className="text-sm font-medium text-foreground/70">{kpi.title}</h3>
    <p className="mt-1 text-2xl font-bold text-foreground">{kpi.value}</p>
    <p className="mt-1 text-xs text-foreground/60">{kpi.trend}</p>
    {kpi.decorative}
  </CardContent>
</Card>
```

### ClinicalTab

```tsx
<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
  <PatientOutcomesCard />
  <TreatmentSuccessCard />
  <DiagnosisTrendsChart />
  <ReadmissionChart />
</div>
```

### OperationsTab

```tsx
<div className="space-y-6">
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <PatientFlowCard />
    <WaitTimesCard />
  </div>
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <BedOccupancyChart />
    <DepartmentLoadChart />
  </div>
</div>
```

### FinancialTab

```tsx
<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
  <BillingSummaryCard />
  <InsuranceClaimsCard />
  <RevenueTrendChart />
  <CostAnalysisChart />
</div>
```

---

## Chart Specifications

### Recharts Configuration

| Element | Configuration |
|---------|---------------|
| Grid | `strokeDasharray="3 3" stroke="var(--border)"` |
| Axis text | `fill="var(--muted-foreground)"` |
| Colors | `var(--chart-1)` through `var(--chart-5)` |
| Tooltip | `bg-card border-border` |

### Chart Card Shell

```tsx
<Card className="bg-card rounded-2xl border border-border p-5 shadow-sm">
  <CardHeader className="pb-2">
    <CardTitle className="text-base font-semibold">{title}</CardTitle>
    <CardDescription>{description}</CardDescription>
  </CardHeader>
  <CardContent>
    <div className="h-[300px]">
      {/* Recharts component */}
    </div>
  </CardContent>
</Card>
```

---

## Department Filter

| Property | Value |
|----------|-------|
| Options | All Departments, Emergency, Cardiology, Pediatrics, Oncology, etc. |
| Default | "All Departments" |
| Style | `bg-card border-border rounded-lg` |

---

## Export Tools

| Format | Action |
|--------|--------|
| CSV | Download raw data |
| PDF | Generate report |
| Print | Open print dialog |

**Button Style:**
```tsx
"bg-muted text-foreground hover:bg-muted/80 rounded-lg"
```

---

## Color Tokens

| Token | Usage |
|-------|-------|
| `bg-chart-1` to `bg-chart-4` | KPI card surfaces |
| `bg-card` | Chart card backgrounds |
| `bg-muted` | Export buttons, supporting UI |
| `text-foreground` | Primary text, metrics |
| `text-foreground/70` | KPI labels |
| `text-foreground/60` | KPI trend copy |
| `text-muted-foreground` | Axis text, descriptions |
| `text-success` | Explicit positive deltas when separated from chart cards |
| `text-destructive` | Negative trends |
| `--chart-1` to `--chart-5` | Chart colors |

---

## Responsive Behavior

| Breakpoint | Layout Changes |
|------------|----------------|
| Desktop (>=1024px) | 4-col KPIs, 2-col charts |
| Tablet (>=768px) | 2-col KPIs, 1-col charts |
| Mobile (<768px) | 1-col everything, scrollable tabs |

---

## Data Sources

| Tab | Data Source |
|-----|-------------|
| Overview | Aggregated metrics API |
| Clinical | Clinical outcomes API |
| Operations | Hospital operations API |
| Financial | Billing/Finance API |

---

## Related Files

| File | Purpose |
|------|---------|
| `AnalyticsLayout.tsx` | Layout wrapper |
| `StatisticsHeader.tsx` | Header component |
| `StatisticsTabs.tsx` | Tab navigation |
| `DepartmentFilter.tsx` | Filter dropdown |
| `mock-data.ts` | Mock data generators |
| `lib/statistics-route-state.ts` | URL state management |

---

## Modification Checklist

- [ ] Maintain responsive grid (1/2/4 column breakpoints)
- [ ] Use `--chart-*` CSS variables for charts
- [ ] Verify Recharts tooltip styling
- [ ] Test department filter across all tabs
- [ ] Ensure export tools functional
- [ ] Run `pnpm nx run web:build` to verify
