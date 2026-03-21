# Admin Dashboard Screen Specification

> **Route:** `/dashboard`  
> **Layout:** `UniversalLayout persona="admin"`  
> **RightSidebar:** Slim sidebar with calendar icon → Floating drawer (Calendar + Timeline)  
> **Last Updated:** 2026-03-17

---

## Overview

The Admin Dashboard is the primary landing page for administrators, providing a comprehensive overview of hospital operations through a bento-grid metrics section and administrative control tower cards for live patient flow, resource utilization, and command center tasks.

---

## Architecture

```
DashboardPage
├── Header (title + subtitle)
├── StatsBentoCards (5-card responsive grid)
│   ├── Revenue Today (tall left, row-span-2)
│   ├── Today's Appointments (bar chart)
│   ├── Patient Census (semi-circle gauge)
│   ├── Bed Occupancy (progress bars)
│   └── Staff On Duty (progress bars)
└── DashboardPageClient
    ├── AdminMetricGrid (loading/empty/error states)
    ├── LivePatientFlow (5-stage patient journey)
    ├── CriticalResourceMatrix (4 resources with progress)
    └── AdminCommandCenter (pending action tasks)
```

---

## File Map

| Component | File Path |
|-----------|-----------|
| `DashboardPage` | `src/app/(dashboard)/dashboard/page.tsx` |
| `StatsBentoCards` | `src/features/dashboard/components/StatsBentoCards.tsx` |
| `PatientCensusCard` | `src/features/dashboard/components/bento/DevicesDonutCard.tsx` |
| `BentoMediaCard` | `src/features/dashboard/components/bento/BentoMediaCard.tsx` |
| `DashboardPageClient` | `src/features/dashboard/components/DashboardPageClient.tsx` |
| `LivePatientFlow` | `src/features/dashboard/components/DashboardAdminOptions.tsx` |
| `CriticalResourceMatrix` | `src/features/dashboard/components/DashboardAdminOptions.tsx` |
| `AdminCommandCenter` | `src/features/dashboard/components/DashboardAdminOptions.tsx` |
| `RightSidebarDrawer` | `src/components/shared/layout/RightSidebarDrawer.tsx` |
| `AdminCalendarSidebar` | `src/components/shared/layout/AdminCalendarSidebar.tsx` |
| `CalendarSidebar` | `src/components/shared/layout/CalendarSidebar.tsx` |
| `Timeline` | `src/features/dashboard/components/Timeline.tsx` |

---

## Layout Specifications

### Page Header

```tsx
<div className="flex flex-col gap-4">
  <div>
    <h1 className="text-2xl font-semibold text-foreground">Admin Overview</h1>
    <p className="mt-1 text-sm text-muted-foreground">
      Real-time hospital operations at a glance.
    </p>
  </div>
  {/* ...content */}
</div>
```

| Property | Value |
|----------|-------|
| Title | "Admin Overview" |
| Title size | `text-2xl font-semibold` |
| Subtitle | "Real-time hospital operations at a glance." |
| Subtitle size | `text-sm text-muted-foreground` |
| Gap below | `gap-4` |

---

## Bento Grid Section

### Grid Container

```tsx
<section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
  {/* Cards */}
</section>
```

| Breakpoint | Columns | Notes |
|------------|---------|-------|
| Mobile (<768px) | 1 | Stack vertically |
| Tablet (>=768px) | 2 | 2-column grid |
| Desktop (>=1024px) | 3 | 3-column with row spans |

### Card 1: Revenue Today (Tall Left)

| Property | Value |
|----------|-------|
| Grid span | `md:col-span-1 lg:row-span-2` |
| Title | "Revenue Today" |
| Description | "Billing by department." |
| Badge | Total revenue formatted (e.g., "₹10.5L") |

**Revenue Streams:**
| Department | Amount | Color Token |
|------------|--------|-------------|
| Consultations (OPD/IPD) | ₹184,000 | `bg-chart-1/85` |
| Surgeries & Procedures | ₹312,000 | `bg-chart-2/75` |
| Pharmacy & Dispensary | ₹96,000 | `bg-chart-4/70` |
| Lab & Diagnostics | ₹128,000 | `bg-chart-3/65` |
| Radiology & Imaging | ₹74,000 | `bg-chart-1/70` |
| Room & Bed Charges | ₹156,000 | `bg-chart-2/60` |
| Emergency Services | ₹62,000 | `bg-destructive/70` |
| Physiotherapy & Rehab | ₹38,000 | `bg-chart-4/55` |

### Card 2: Today's Appointments

| Property | Value |
|----------|-------|
| Grid span | `md:col-span-1` |
| Title | "Today's Appointments" |
| Description | "Hourly booking distribution." |
| Badge | "Today" |
| Stats | Total, Completed (68), Peak hour |

**Hourly Data (8AM-4PM):**
| Time | Count |
|------|-------|
| 8AM | 6 |
| 9AM | 14 |
| 10AM | 22 |
| 11AM | 28 |
| 12PM | 18 |
| 1PM | 10 |
| 2PM | 20 |
| 3PM | 16 |
| 4PM | 8 |

### Card 3: Patient Census

| Property | Value |
|----------|-------|
| Grid span | `md:col-span-1` |
| Title | "Patient Census" |
| Component | `PatientCensusCard` (semi-circle gauge) |
| Total | 271 patients |

**Census Breakdown:**
| Category | Count | Percent | Color Token |
|----------|-------|---------|-------------|
| Inpatient | 142 | 52.4% | `var(--chart-1)` |
| Outpatient | 87 | 32.1% | `var(--chart-2)` |
| Emergency | 28 | 10.3% | `var(--chart-4)` |
| ICU | 14 | 5.2% | `var(--destructive)` |

### Card 4: Bed Occupancy

| Property | Value |
|----------|-------|
| Grid span | `md:col-span-1` |
| Title | "Bed Occupancy" |
| Description | "Ward-level availability." |
| Badge | "Live" |
| Stats | Filled: 80, Available: 20 |

**Ward Data:**
| Ward | Filled | Total | Status |
|------|--------|-------|--------|
| General | 42 | 50 | Normal |
| ICU | 12 | 14 | High (>85% = destructive) |
| Emergency | 18 | 24 | Normal |
| Maternity | 8 | 12 | Normal |

### Card 5: Staff On Duty

| Property | Value |
|----------|-------|
| Grid span | `md:col-span-1` |
| Title | "Staff On Duty" |
| Description | "Current shift coverage." |
| Badge | "This Shift" |
| Stats | On Duty: 72, Capacity: 96, Coverage: 75% |

**Staff Data:**
| Role | On Duty | Total |
|------|---------|-------|
| Doctors | 18 | 24 |
| Nurses | 42 | 56 |
| Technicians | 12 | 16 |

---

## DashboardPageClient Section

### Admin Control Tower Layout

```tsx
<div className="flex flex-col gap-6">
  <section className="rounded-3xl border border-border bg-card px-6 py-7 shadow-soft lg:px-8">
    <h1 className="text-3xl font-semibold text-foreground">Today's admin priorities</h1>
    <p className="max-w-3xl text-sm text-muted-foreground">
      Use the shared dashboard to review decisions, clear exceptions, and hand work to the operational teams.
    </p>
    <AdminMetricGrid metrics={...} previewState={...} />
  </section>

  <LivePatientFlow />
  <CriticalResourceMatrix />
  <AdminCommandCenter />
</div>
```

### AdminMetricGrid States

| State | Visual |
|-------|--------|
| `loading` | 4 skeleton cards |
| `empty` | "No admin metrics configured yet" state card |
| `error` | "Dashboard preview unavailable" with retry |
| `ready` | 4 metric cards with label, value, note |

### Card 1: Live Patient Flow

**Visual:** 5-stage horizontal pipeline with connecting line

| Stage | Icon | Status | Badge |
|-------|------|--------|-------|
| ER intake | Siren | 14 waiting | "High Wait" (destructive) |
| Admission | Users | 8 processing | "Warning" (outline) |
| Procedures | Stethoscope | 5 active | "On Track" (success) |
| Clearance | BedDouble | 12 ready | "On Track" (success) |
| Discharged | ArrowRight | 34 today | "Completed" (secondary) |

### Card 2: Critical Resource Matrix

**Visual:** 2x2 grid of resource cards with progress bars

| Resource | Usage | Status | Label |
|----------|-------|--------|-------|
| Operating Rooms | 82% | warning | 8/10 active |
| ICU Beds | 92% | destructive | 13/14 occupied |
| MRI Scanners | 45% | optimal | 1/2 active |
| Emergency Bays | 88% | warning | 21/24 filled |

**Styling:**
- Progress bar: `h-2` with color based on usage
- Container: `rounded-2xl border border-border bg-muted/20 p-4`
- Status colors: optimal (default), warning (amber), destructive (red)

### Card 3: Admin Command Center

**Visual:** Scrollable task list (280px height) with action buttons

| Task | Type | Time | Priority | Actions |
|------|------|------|----------|---------|
| Approve $150k Medical Supply PO | Finance | 10 min ago | high | Decline / Approve |
| VIP Admission to Suite 4A | Operations | 1 hr ago | medium | Decline / Approve |
| Surgeon Credential Renewal | Compliance | 2 hrs ago | low | Decline / Approve |
| System Downtime Notification | IT | 3 hrs ago | medium | Decline / Approve |

**Header:** Shows "4 pending actions" badge

---

## Right Sidebar (Slim + Floating Drawer)

### Slim Sidebar

**File:** `src/components/shared/layout/RightSidebarDrawer.tsx`

| Property | Value |
|----------|-------|
| Position | Fixed right edge |
| Width | `w-12` (48px) |
| Top offset | `top-16` (below TopNavBar) |
| Bottom | Full height |
| Background | `bg-background/80 backdrop-blur-sm` |
| Border | Left border only |
| Icons | Calendar, Clinical (Provider), Billing (Admin/Fulfillment), Compliance (Provider) |

**Behavior:** Clicking an icon opens the corresponding floating drawer panel. 
The system manages states for `calendar`, `clinical-copilot`, `billing-copilot`, and `compliance-copilot`.

### Floating Drawer (Multi-Panel)

**Key Files:**
- `src/components/shared/layout/AdminCalendarSidebar.tsx`
- `src/features/staff/components/StaffBillingCopilotSidebar.tsx`
- `src/features/provider/components/ProviderClinicalCopilotSidebar.tsx`
- `src/features/provider/components/ProviderComplianceCopilotSidebar.tsx`

| Property | Value |
|----------|-------|
| Position | Fixed, slides from right |
| Width | `w-[480px]` |
| Spacing | 16px from top/bottom/right, 8px from slim sidebar |
| Border radius | `rounded-xl` |
| Shadow | `shadow-2xl` |
| Animation | `transition-all duration-200 ease-in-out` |

**Copilot Composition:**
- Uses shadcn `Card`, `CardHeader`, `CardTitle`, `CardContent` components with `flex-col` layout to prevent content compression.
- Includes preloaded context cards (e.g., Patient ID, Balance, Insurance).
- Interactive quick action buttons triggering `sonner` toasts.
- Scrollable content area distinct from the fixed header/badge section.

**Date Behavior:**
- Default: Current date (`new Date()`)
- Uses `createDashboardReferenceDate()` helper
- Label displays "Today" dynamically

**Layout:**
```
┌─────────────────────────────┬─────╭──────────────────╮
│                             │  📅 │  Calendar        │
│  Bento Grid                 │     │  + Add event btn │
│  (main content)             │     │  + Refresh btn   │
│                             │     │  + View btn      │
│                             │     │  ─────────────── │
│                             │     │  Timeline        │
└─────────────────────────────┴─────╰──────────────────╯
            ↑                      ↑      ↑
      Content area            Slim   Floating Drawer
                              Sidebar (16px margin)
```

---

## Styling Rules

### Glass Card Shell (Bento Cards)

```tsx
// Surface
bg-card text-foreground

// Border
border border-border

// Shape
rounded-3xl

// Elevation
shadow-elevated
hover:-translate-y-0.5 border-border/80 shadow-xl
```

### Decorative Blur Orbs

```tsx
// Top-right orb
<div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 
  rounded-full bg-foreground/5 blur-3xl transition-opacity duration-200 
  group-hover:opacity-90" />

// Bottom-left orb
<div className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 
  rounded-full bg-muted blur-3xl" />
```

### Admin Control Tower Cards

```tsx
// Card wrapper
<Card className="rounded-3xl border border-border shadow-soft lg:p-2 mb-6">

// Content sections
<CardHeader className="pb-4">
  <h2 className="text-xl font-semibold text-foreground">Title</h2>
  <p className="text-sm text-muted-foreground">Description</p>
</CardHeader>
<CardContent>{/* Content */}</CardContent>
```

---

## Color Tokens

| Token | Usage |
|-------|-------|
| `--chart-1` | Inpatient census, revenue bars |
| `--chart-2` | Outpatient census, staff bars |
| `--chart-3` | Lab revenue, bed occupancy |
| `--chart-4` | Emergency census, pharmacy |
| `--destructive` | ICU census, high wait badges, critical priority |
| `--success` | On Track badges (procedures, clearance) |
| `--warning` | Warning states (admission stage, resource usage 80-90%) |
| `--background` | Page background |
| `--foreground` | Primary text |
| `--muted-foreground` | Secondary text |
| `--card` | Card backgrounds |
| `--border` | Borders |

---

## Responsive Behavior

| Breakpoint | Layout Changes |
|------------|----------------|
| Mobile | Bento cards stack vertically (1 col), RightSidebar hidden |
| Tablet | 2-column bento grid, patient flow wraps |
| Desktop | 3-column bento grid, RightSidebar visible |

---

## Related Files

| File | Purpose |
|------|---------|
| `StatsBentoCards.tsx` | Bento grid composition |
| `PatientCensusCard.tsx` | Semi-circle gauge card |
| `BentoMediaCard.tsx` | Media card shell for revenue/appointments |
| `DashboardPageClient.tsx` | Main dashboard client with role-based views |
| `DashboardAdminOptions.tsx` | LivePatientFlow, CriticalResourceMatrix, AdminCommandCenter |
| `useDashboardControlTowerData.ts` | Hook for admin metrics data |
| `dashboard-fixtures.ts` | Mock data for preview states |
| `RightSidebar.tsx` | Calendar + Timeline sidebar |
| `Timeline.tsx` | Daily schedule events |
| `reference-date.ts` | Date helper (now dynamic) |

---

## Role-Based Behavior

The `DashboardPageClient` shows different views based on user role:

| Role | View |
|------|------|
| `isAdminControlTower` (super_admin, admin, operations_manager) | Full admin priorities + metrics + control tower cards |
| Other authenticated users | Shared command center (LivePatientFlow, ResourceMatrix, CommandCenter only) |
| Provider view | Provider quick access with shortcuts |

---

## Modification Checklist

- [ ] Maintain 3-column bento grid on desktop (was 12-column in old design)
- [ ] Use INR formatting helper `formatINR()` for revenue display
- [ ] Use semantic chart colors for data visualization
- [ ] Verify admin control tower cards show appropriate actions
- [ ] Test role-based view switching
- [ ] Run `pnpm nx run web:build` to verify
- [ ] Run `pnpm --filter @khanect/web exec vitest run` for tests
