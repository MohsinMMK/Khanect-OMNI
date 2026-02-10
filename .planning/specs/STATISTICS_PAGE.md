# Statistics & Reports Page Documentation

> **Route:** `/statistics`
> **File:** `src/app/(dashboard)/statistics/page.tsx`
> **Last Updated:** February 2026

---

## Overview

The Statistics & Reports page provides comprehensive hospital performance analytics across four tabbed sections: Overview, Operations, Financial, and Clinical. It lives within the `(dashboard)` route group and inherits the `AppShell` layout (Sidebar + TopHeader + RightSidebar) from `(dashboard)/layout.tsx`.

**Important:** This page does NOT wrap its content in `<AppShell>` — the parent layout already provides it. Only render page-level content directly.

---

## Page Architecture

```
(dashboard)/layout.tsx → AppShell (Sidebar + TopHeader + RightSidebar)
  └── statistics/page.tsx → StatisticsHeader + StatisticsTabs + Tab Content
```

### State Management

The page manages three pieces of client-side state:

| State        | Type                                                      | Default      | Purpose                     |
| ------------ | --------------------------------------------------------- | ------------ | --------------------------- |
| `activeTab`  | `'overview' \| 'operations' \| 'financial' \| 'clinical'` | `'overview'` | Controls which tab renders  |
| `dateRange`  | `string`                                                  | `'30d'`      | Date filter for all tabs    |
| `department` | `string`                                                  | `'all'`      | Department filter for tabs  |

---

## Component Hierarchy

```
StatisticsPage
├── StatisticsHeader          # Title, DepartmentFilter, DateRange select, ExportTools
├── StatisticsTabs            # Tab bar (Overview, Operations, Financial, Clinical)
└── [Active Tab Content]
    ├── OverviewTab           # KpiSummaryCards + KeyTrendChart + DepartmentOverviewChart
    ├── OperationsTab         # BedOccupancyChart + PatientFlowCard + DepartmentLoadChart + WaitTimesCard
    ├── FinancialTab          # RevenueTrendChart + BillingSummaryCard + CostAnalysisChart + InsuranceClaimsCard
    └── ClinicalTab           # ReadmissionChart + PatientOutcomesCard + DiagnosisTrendsChart + TreatmentSuccessCard
```

---

## Shared Components

### StatisticsHeader

> **File:** `src/components/statistics/StatisticsHeader.tsx`

Top-level header bar containing page title, department filter, date range selector, and export tools.

**Props:**

| Prop                   | Type                      | Description                    |
| ---------------------- | ------------------------- | ------------------------------ |
| `dateRange`            | `string`                  | Current date range value       |
| `onDateRangeChange`    | `(value: string) => void` | Date range change handler      |
| `department`           | `string`                  | Current department filter      |
| `onDepartmentChange`   | `(value: string) => void` | Department change handler      |

**Layout:** `flex` row with title on left, controls (DepartmentFilter + DateRange Select + ExportTools) on right. Wraps responsively on small screens.

### StatisticsTabs

> **File:** `src/components/statistics/StatisticsTabs.tsx`

Horizontal tab bar with four tabs. Active tab uses `border-b-2 border-accent-pink` underline style.

**Tabs:** `Overview` | `Operations` | `Financial` | `Clinical`

### DepartmentFilter

> **File:** `src/components/statistics/DepartmentFilter.tsx`

Select dropdown (200px wide, white bg) with Building2 icon. Options: All Departments, Emergency, Surgery, Pediatrics, General Medicine, ICU.

### ExportToolsEnhanced

> **File:** `src/components/statistics/ExportToolsEnhanced.tsx`

Three outline buttons: Export CSV (Download icon), Export PDF (FileText icon), Print (Printer icon). Uses `sonner` toast for feedback. Hidden during print (`print:hidden`).

---

## Tab Content Specifications

### Overview Tab

> **File:** `src/components/statistics/overview/OverviewTab.tsx`

**Layout:** Vertical grid with `gap-5`.

| Row | Left (col-span-4)     | Right (col-span-3)          |
| --- | --------------------- | --------------------------- |
| 1   | KpiSummaryCards (full width, 2×4 grid) |                |
| 2   | KeyTrendChart         | DepartmentOverviewChart      |

#### KpiSummaryCards

> **File:** `src/components/statistics/overview/KpiSummaryCards.tsx`

Four colored Intelly-style stat cards in a `grid-cols-2 lg:grid-cols-4 gap-5` layout.

| Card           | Background       | Decorative Element             |
| -------------- | ---------------- | ------------------------------ |
| Total Patients | `bg-accent-yellow` | Circle shapes (`#e6c85a`)     |
| Revenue        | `bg-accent-sky`    | Star SVGs (`#9ab5d4`)         |
| Avg Stay       | `bg-accent-sage`   | Circle shapes (`#889a56`)     |
| Satisfaction   | `bg-accent-pink`   | Heart SVG (`#e8a0c4`)         |

**Card classes:** `rounded-2xl border-none overflow-hidden relative`

#### KeyTrendChart

> **File:** `src/components/statistics/overview/KeyTrendChart.tsx`

Recharts `AreaChart` showing daily patient volume. Uses `generateOccupancyData()` (14 days). Card has `rounded-2xl` border radius. Includes hydration guard skeleton.

**Area fill:** `#F5B8DB` (accent-pink) at 30% opacity, stroke `#F5B8DB`.

#### DepartmentOverviewChart

> **File:** `src/components/statistics/overview/DepartmentOverviewChart.tsx`

Recharts `PieChart` (donut) showing patient distribution by department. Card has `rounded-2xl` border radius.

**Color mapping (Intelly palette):**

| Department  | Color     | Token          |
| ----------- | --------- | -------------- |
| Emergency   | `#F5B8DB` | accent-pink    |
| Surgery     | `#F5D867` | accent-yellow  |
| Pediatrics  | `#B6CAEB` | accent-sky     |
| General     | `#9AAB63` | accent-sage    |
| ICU         | `#1C1C1C` | sidebar dark   |

---

### Operations Tab

> **File:** `src/components/statistics/operations/OperationsTab.tsx`

**Layout:** Two rows, each `lg:grid-cols-7 gap-5`.

| Row | Left (col-span-4)   | Right (col-span-3) |
| --- | ------------------- | ------------------- |
| 1   | BedOccupancyChart   | PatientFlowCard     |
| 2   | DepartmentLoadChart | WaitTimesCard       |

#### BedOccupancyChart

> **File:** `src/components/statistics/operations/BedOccupancyChart.tsx`

Recharts `AreaChart` with occupancy percentage over 14 days. Includes a `ReferenceLine` at 85% target. Card has `rounded-2xl`.

#### PatientFlowCard

> **File:** `src/components/statistics/operations/PatientFlowCard.tsx`

Intelly-style colored card (`bg-accent-pink rounded-2xl border-none`). Shows admissions/discharges/transfers stats with a small `BarChart`. Heart decorative SVG.

#### DepartmentLoadChart

> **File:** `src/components/statistics/operations/DepartmentLoadChart.tsx`

Recharts horizontal `BarChart` showing capacity utilization per department. Card has `rounded-2xl`.

**Color thresholds (Intelly palette):**

| Load Level   | Condition     | Color     | Token         |
| ------------ | ------------- | --------- | ------------- |
| High         | > 85%         | `#F5B8DB` | accent-pink   |
| Medium       | 70–85%        | `#F5D867` | accent-yellow |
| Low          | < 70%         | `#9AAB63` | accent-sage   |

#### WaitTimesCard

> **File:** `src/components/statistics/operations/WaitTimesCard.tsx`

Intelly-style colored card (`bg-accent-yellow rounded-2xl border-none`). Shows avg/longest/shortest wait times with horizontal progress bars per department. Circle decorations (`#e6c85a`).

---

### Financial Tab

> **File:** `src/components/statistics/financial/FinancialTab.tsx`

**Layout:** Two rows, each `lg:grid-cols-7 gap-5`.

| Row | Left (col-span-4)  | Right (col-span-3)   |
| --- | ------------------ | -------------------- |
| 1   | RevenueTrendChart  | BillingSummaryCard   |
| 2   | CostAnalysisChart  | InsuranceClaimsCard  |

#### RevenueTrendChart

> **File:** `src/components/statistics/financial/RevenueTrendChart.tsx`

Recharts `AreaChart` comparing revenue vs expenses over 6 months. Card has `rounded-2xl`.

#### BillingSummaryCard

> **File:** `src/components/statistics/financial/BillingSummaryCard.tsx`

Intelly-style colored card (`bg-accent-sky rounded-2xl border-none`). Shows pending/completed/overdue billing amounts. Star decorative SVGs (`#9ab5d4`).

#### CostAnalysisChart

> **File:** `src/components/statistics/financial/CostAnalysisChart.tsx`

Recharts stacked `BarChart` showing monthly cost breakdown (staff, supplies, equipment, overhead). Card has `rounded-2xl`.

#### InsuranceClaimsCard

> **File:** `src/components/statistics/financial/InsuranceClaimsCard.tsx`

Intelly-style colored card (`bg-accent-sage rounded-2xl border-none`). Contains a small donut `PieChart` with legend. Circle decorations (`#889a56`).

**Insurance pie colors:** Approved `#9AAB63`, Pending `#F5D867`, Denied `#F5B8DB`

---

### Clinical Tab

> **File:** `src/components/statistics/clinical/ClinicalTab.tsx`

**Layout:** Two rows, each `lg:grid-cols-7 gap-5`.

| Row | Left (col-span-4)       | Right (col-span-3)      |
| --- | ----------------------- | ----------------------- |
| 1   | ReadmissionChart        | PatientOutcomesCard     |
| 2   | DiagnosisTrendsChart    | TreatmentSuccessCard    |

#### ReadmissionChart

> **File:** `src/components/statistics/clinical/ReadmissionChart.tsx`

Recharts `LineChart` showing monthly readmission rate with a `ReferenceLine` at 5% target. Card has `rounded-2xl`.

#### PatientOutcomesCard

> **File:** `src/components/statistics/clinical/PatientOutcomesCard.tsx`

Intelly-style colored card (`bg-accent-pink rounded-2xl border-none`). Shows improved/stable/declined percentages. Heart decorative SVG (`#e8a0c4`).

#### DiagnosisTrendsChart

> **File:** `src/components/statistics/clinical/DiagnosisTrendsChart.tsx`

Recharts horizontal `BarChart` showing top 8 diagnoses by patient count. Card has `rounded-2xl`.

#### TreatmentSuccessCard

> **File:** `src/components/statistics/clinical/TreatmentSuccessCard.tsx`

Intelly-style colored card (`bg-accent-yellow rounded-2xl border-none`). Shows treatment success rate (87.5%) with a sparkline `LineChart`. Circle decorations (`#e6c85a`).

---

## Mock Data

> **File:** `src/components/statistics/mock-data.ts`

All data generators are deterministic (no `Math.random`). Data is statically generated at module scope or via `useMemo`.

| Generator                      | Returns             | Used By                |
| ------------------------------ | ------------------- | ---------------------- |
| `generateKpiData()`            | `KpiItem[]`         | (available, not used)  |
| `generateOccupancyData(days)`  | `OccupancyPoint[]`  | KeyTrendChart, BedOccupancyChart |
| `generatePatientFlowData()`    | `PatientFlowPoint[]`| PatientFlowCard        |
| `generateWaitTimesData()`      | `WaitTimeItem[]`    | WaitTimesCard          |
| `generateDepartmentLoadData()` | `DepartmentLoadItem[]` | DepartmentLoadChart |
| `generateRevenueData(months)`  | `RevenuePoint[]`    | RevenueTrendChart      |
| `generateBillingData()`        | `BillingData`       | (available, not used)  |
| `generateCostData()`           | `CostPoint[]`       | CostAnalysisChart      |
| `generateInsuranceData()`      | `InsuranceSlice[]`  | InsuranceClaimsCard    |
| `generateOutcomesData()`       | `OutcomesData`      | (available, not used)  |
| `generateReadmissionData(months)` | `ReadmissionPoint[]` | ReadmissionChart   |
| `generateDiagnosisData()`      | `DiagnosisItem[]`   | DiagnosisTrendsChart   |
| `generateTreatmentData()`      | `TreatmentPoint[]`  | TreatmentSuccessCard   |

---

## Design Rules

### Card Border Radius

All Card components on this page use `rounded-2xl` (16px) per the Intelly design system:

- **Colored Intelly cards** (KPI, Flow, Wait, Billing, Insurance, Outcomes, Treatment): Set via className on `<Card>`
- **Chart wrapper cards** (all Recharts containers): Set via `className="rounded-2xl"` on `<Card>`

### Color Palette

Only use Intelly accent colors — no generic Tailwind colors (red, orange, blue, green, purple):

| Token           | Hex       | Usage                              |
| --------------- | --------- | ---------------------------------- |
| `accent-yellow` | `#F5D867` | Patients, warnings, medium load    |
| `accent-pink`   | `#F5B8DB` | Sessions, highlights, high load    |
| `accent-sage`   | `#9AAB63` | Success, payments, low load        |
| `accent-sky`    | `#B6CAEB` | Info, diagnostics, revenue         |
| `sidebar`       | `#1C1C1C` | Dark accents (ICU, chart strokes)  |

### Hydration Guards

All Recharts components use a `mounted` state guard to prevent SSR/hydration mismatch:

```tsx
const [mounted, setMounted] = useState(false)
useEffect(() => setMounted(true), [])
if (!mounted) return <Skeleton className="h-[300px] w-full rounded-2xl" />
```

### Grid Layout Pattern

All tabs follow the same grid pattern for consistency:

```
lg:grid-cols-7 gap-5
├── lg:col-span-4 → Chart (wider)
└── lg:col-span-3 → Intelly card (narrower)
```

---

## File Tree

```
src/
├── app/(dashboard)/statistics/
│   └── page.tsx                          # Page component (no AppShell wrapper)
└── components/statistics/
    ├── mock-data.ts                      # Deterministic data generators
    ├── StatisticsHeader.tsx              # Page header with filters
    ├── StatisticsTabs.tsx                # Tab navigation bar
    ├── DepartmentFilter.tsx              # Department select dropdown
    ├── ExportToolsEnhanced.tsx           # CSV/PDF/Print export buttons
    ├── overview/
    │   ├── OverviewTab.tsx               # Tab container
    │   ├── KpiSummaryCards.tsx           # 4 colored KPI cards
    │   ├── KeyTrendChart.tsx             # Area chart (patient volume)
    │   └── DepartmentOverviewChart.tsx   # Donut chart (dept distribution)
    ├── operations/
    │   ├── OperationsTab.tsx             # Tab container
    │   ├── BedOccupancyChart.tsx         # Area chart (bed occupancy)
    │   ├── PatientFlowCard.tsx           # Colored card (admissions flow)
    │   ├── DepartmentLoadChart.tsx       # Bar chart (capacity utilization)
    │   └── WaitTimesCard.tsx             # Colored card (wait times)
    ├── financial/
    │   ├── FinancialTab.tsx              # Tab container
    │   ├── RevenueTrendChart.tsx         # Area chart (revenue vs expenses)
    │   ├── BillingSummaryCard.tsx        # Colored card (billing stats)
    │   ├── CostAnalysisChart.tsx         # Stacked bar chart (cost breakdown)
    │   └── InsuranceClaimsCard.tsx       # Colored card (insurance pie)
    └── clinical/
        ├── ClinicalTab.tsx               # Tab container
        ├── ReadmissionChart.tsx           # Line chart (readmission rate)
        ├── PatientOutcomesCard.tsx        # Colored card (outcomes)
        ├── DiagnosisTrendsChart.tsx       # Bar chart (top diagnoses)
        └── TreatmentSuccessCard.tsx       # Colored card (success sparkline)
```
