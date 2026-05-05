# Admin Screen Specs

> Route group: _authenticated/_admin | Shell: AdminSidebar | Config: adminSidebarConfig
> **Convention:** Routes in this group define page components inline in their route files unless noted otherwise.



---

## Source: ai-assistant.md

# Admin AI Assistant

- Route: `/ai-assistant`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._admin.ai-assistant.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._admin.ai-assistant.lazy.tsx` (inline page component)
- Primary screen entry: Inline `AIAssistantPage`
- Layout shell: page wraps `AdminSidebar` shell directly

## Purpose

Admin chat surface for the hospital assistant workflow.

## Composition

The AI assistant page is defined **inline** in the lazy route file. It includes:

- Page header: "AI Assistant" with subtitle "Ask questions and get help from the AI assistant"
- Chat message area with scrollable history
- Message bubbles (user = primary bg, assistant = muted bg)
- Input field with Enter-to-send
- Send button

### Current Behavior

The chat currently uses a **simulated placeholder response**:
- User messages are added to local state immediately
- After 1 second delay, a placeholder assistant response is appended:
  > "This is a placeholder response. AI integration will be implemented in a future phase."

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._admin.ai-assistant.lazy.tsx` | Inline `AIAssistantPage` component |
| `apps/web-vite/app/components/shell/ContentSkeleton.tsx` | Pending skeleton |

## Implementation Notes

- Route-local page component; no separate feature file
- This page is an implementation exception because it wraps the admin shell inside the page file
- The chat UI is fully route-local and does not delegate to a feature-owned page component
- The page currently simulates AI responses with `setTimeout`; real integration with `apps/web-vite/app/lib/server-fns/ai-chat.ts` is planned for a future phase
- Uses a native `<input>` element rather than `@khanect/ui` `Input` component
- Uses a native `<button>` element rather than `@khanect/ui` `Button` component

## Related Docs

- [`./api-docs.md`](./api-docs.md)
- [`../../reference-map/routes.md`](../../reference-map/routes.md)


---

## Source: api-docs.md

# Admin API Docs

- Route: `/api-docs`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._admin.api-docs.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._admin.api-docs.lazy.tsx` (inline page component)
- Primary screen entry: Inline `APIDocsPage` with inline `Endpoint` helper
- Layout shell: page wraps `AdminSidebar` shell directly

## Purpose

Admin-facing API documentation page with a static endpoint reference and a lightweight usage reference.

## Composition

The API docs page is defined **inline** in the lazy route file. It includes:

- Page header: "API Documentation" with subtitle "Reference documentation for the Khanect API"
- Authentication section with JWT bearer token example
- Base URL section
- Endpoints list with method badges and descriptions
- Coming Soon section for interactive OpenAPI/Swagger explorer

### Inline `Endpoint` Helper Component

Renders a single endpoint row with:
- Method badge (`GET` = secondary, `POST` = default, `PUT`/`PATCH` = outline, `DELETE` = destructive)
- Path as monospace code
- Description

Current endpoints documented:
- `GET /patients`
- `POST /patients`
- `GET /appointments`
- `POST /appointments`
- `GET /billing/invoices`
- `GET /compliance/items`

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._admin.api-docs.lazy.tsx` | Inline `APIDocsPage` and `Endpoint` components |
| `apps/web-vite/app/components/shell/ContentSkeleton.tsx` | Pending skeleton |
| `@khanect/ui` components: `Badge`, `Card`, `CardContent` |

## Implementation Notes

- Route-local page component; no separate feature file
- This page is an implementation exception because it wraps the admin shell inside the page file
- The displayed endpoints are hardcoded in the route file, not generated from backend contracts
- The tRPC section currently references `packages/api-client/src/` as the router location

## Related Docs

- [`./ai-assistant.md`](./ai-assistant.md)
- [`../../reference-map/routes.md`](../../reference-map/routes.md)


---

## Source: billing.md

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

- Route-local page component; no separate `BillingPage.tsx` in `components/billing/`
- `BillingStatCard` â†’ `StatsCards`; `InvoiceTable` â†’ `BillingTable`
- `RevenueDonut`, `LatestTransactions`, and `WaitingBills` **do not exist** in the codebase
- Claims-related components live in `apps/web-vite/app/components/claims/`, not `components/billing/`
- The right drawer is available for admin routes; toggle buttons live in TopNav
- Billing-specific features are handled within the billing page components

## Related Docs

- [`./staff.md`](./staff.md)
- [`../../components/README.md`](../../components/README.md)


---

## Source: compliance.md

# Admin Compliance

- Route: `/compliance`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._admin.compliance.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._admin.compliance.lazy.tsx` (inline `CompliancePage`)
- Primary screen entry: Inline `CompliancePage`
- Layout shell: page wraps `AdminSidebar` shell directly

## Purpose

Admin compliance dashboard for DPDP, ABDM, consent, and related compliance monitoring.

## Composition

The compliance page is defined **inline** in the lazy route file. It includes:

- Page header: "Compliance" with subtitle "Monitor DPDP and ABDM compliance"
- Loading state card
- Warning alert (when present)
- Empty state when no compliance items exist
- Compliance item list with title, status badge, category, last checked date, and due date

### Status Badge Variants
- `compliant` â†’ `secondary`
- `non_compliant` â†’ `destructive`
- `in_progress` / other â†’ `outline`

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._admin.compliance.lazy.tsx` | Inline `CompliancePage` component |
| `apps/web-vite/app/lib/server-fns/compliance.ts` | `complianceListQueryOptions` |
| `apps/web-vite/app/components/shell/ContentSkeleton.tsx` | Pending skeleton |
| `@khanect/ui` components: `Alert`, `AlertDescription`, `Badge`, `Card`, `CardContent` |

### Other Compliance Components (not used by main route)
- `apps/web-vite/app/components/compliance/AnonymizationManager.tsx`
- `apps/web-vite/app/components/compliance/AuditLogViewer.tsx`
- `apps/web-vite/app/components/compliance/ConsentManager.tsx`

## Implementation Notes

- Route-local page component; no `ComplianceDashboard.tsx` in `components/compliance/`
- This page is an implementation exception because it wraps the admin shell in the page file instead of relying solely on the layout route
- The `components/compliance/` directory contains `AnonymizationManager`, `AuditLogViewer`, and `ConsentManager` but these are not imported by the main compliance route
- Compliance UI already participates in the semantic-token cleanup and should not use hardcoded Tailwind accent palettes

## Related Docs

- [`../../color-and-theme/README.md`](../../color-and-theme/README.md)
- [`./README.md`](./README.md)


---

## Source: components/clinical-worklist-panel.md

# Clinical Worklist Panel

> **Component:** `ClinicalWorklistPanel`  
> **Location:** `apps/web-vite/app/components/clinical-worklist/ClinicalWorklistPanel.tsx`  
> **Used In:** Provider dashboard (`/provider`)  
> **Last Updated:** 2026-03-17

---

## Overview

The Clinical Worklist Panel provides a connected master-detail interface for viewing patient lists and their visit details. **Note:** This component is currently used in the provider dashboard, not the admin dashboard.

---

## Architecture

```
ClinicalWorklistPanel
â”œâ”€â”€ Header (Patient's list + Visit details titles)
â”œâ”€â”€ PatientList (scrollable, selectable)
â””â”€â”€ VisitDetails (detail panel for selected patient)
```

---

## File Map

| Component | File Path |
|-----------|-----------|
| `ClinicalWorklistPanel` | `apps/web-vite/app/components/clinical-worklist/ClinicalWorklistPanel.tsx` |
| `PatientList` | `apps/web-vite/app/components/clinical-worklist/PatientList.tsx` |
| `VisitDetails` | `apps/web-vite/app/components/clinical-worklist/VisitDetails.tsx` |

---

## Layout Specifications

### Container

```tsx
<div className="rounded-3xl border border-border bg-card p-6 shadow-soft lg:p-8">
  {/* Header + Content */}
</div>
```

### Header

```tsx
<div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-8">
  <div className="flex flex-1 items-center gap-4">
    <h2 className="text-lg font-semibold text-foreground">Patient&apos;s list</h2>
    <button className="flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-2 text-sm">
      Today
      <ChevronDown className="h-4 w-4" />
    </button>
  </div>
  <div className="flex-1">
    <h2 className="text-lg font-semibold text-foreground">Visit details</h2>
  </div>
</div>
```

### Content Area

```tsx
<div className="flex h-[488px] flex-col lg:flex-row">
  <div className="relative z-10 flex-1 overflow-x-visible overflow-y-auto scrollbar-hide">
    <PatientList onSelectPatient={setSelectedPatient} selectedPatientId={...} />
  </div>
  <div className="h-full flex-1">
    <VisitDetails patient={selectedPatient} ... />
  </div>
</div>
```

| Property | Value |
|----------|-------|
| Container height | `h-[488px]` |
| Layout | Flex row on desktop, column on mobile |
| PatientList | `flex-1`, scrollable |
| VisitDetails | `flex-1`, fills remaining space |

---

## PatientList Component

### Data Structure

```typescript
interface Patient {
  id: string
  name: string
  patientId: string
  age: number
  gender: 'Male' | 'Female' | 'Other'
  visitType: string
  time: string
  priority: 'critical' | 'high' | 'medium' | 'low'
  conditions: string[]
  lastChecked?: string
  lastCheckedLink?: string
  prescription?: { medication: string; dosage: string; frequency: string }[]
  observations?: string
}
```

### Mock Patients (8 total)

| Name | Type | Priority | Time |
|------|------|----------|------|
| Taigo Wilkinson | Emergency Visit | critical | 09:15 AM |
| Samantha Williams | Routine Check-Up | low | 09:15 AM |
| Amy White | Video Consultation | medium | 09:15 AM |
| Tyler Young | Report | high | 09:45 AM |
| Jessica Martinez | Follow-up | low | 10:00 AM |
| Marcus Johnson | Emergency Visit | critical | 10:15 AM |
| Elena Rodriguez | Video Consultation | medium | 10:30 AM |
| David Chen | Routine Check-Up | low | 11:00 AM |

### Visual States

#### Unselected Patient Card

```tsx
className="group flex items-center gap-4 p-4 pr-32 cursor-pointer
  bg-card hover:bg-muted border border-border hover:border-foreground/20
  rounded-2xl mr-4 z-0"
```

- Priority indicator: Left border line (destructive for critical)
- Avatar with visit type icon
- Name and visit type
- Time badge (absolute positioned right)

#### Selected Patient Card

```tsx
className="group flex items-center gap-4 p-4 pr-32 cursor-pointer
  bg-muted/50 backdrop-blur-[2px] border border-border border-r-0
  rounded-2xl rounded-r-none z-10 mr-0"
```

- No right border (connects to VisitDetails)
- Inverted corner decorations for smooth tab connection
- Slightly transparent background

### Priority Styling

| Priority | Left Border | Icon |
|----------|-------------|------|
| critical | `bg-destructive` | AlertCircle |
| high | `bg-border` | Clock |
| medium | `bg-border/70` | Clock |
| low | `bg-border/50` | CheckCircle2 |

### Visit Type Icons

| Visit Type | Icon | Background |
|------------|------|------------|
| Emergency Visit | Stethoscope | `bg-primary` |
| Routine Check-Up | ClipboardCheck | `bg-accent` |
| Video Consultation | Video | `bg-secondary-foreground` |
| Report | Plus | `bg-muted-foreground` |
| Follow-up | ClipboardCheck | `bg-secondary-foreground` |
| Consultation | Stethoscope | `bg-accent` |

---

## VisitDetails Component

### Container

```tsx
<div className="h-full p-6 flex flex-col gap-5 
  bg-muted/50 backdrop-blur-[2px] 
  border-border border-y border-r rounded-r-3xl">
```

### Sections

1. **Priority Badge** - Shows critical/high/medium/low with icon
2. **Patient Header** - Name, gender/age, patient ID
3. **Condition Badges** - Horizontal wrap of conditions
4. **Divider** - `h-px bg-border`
5. **Info Rows:**
   - Last Checked (with prescription link)
   - Observation (notes)
   - Prescription (medication list)
6. **View Full Profile Button** - Link to patient detail page

### Empty State

```tsx
<div className="h-full rounded-3xl flex items-center justify-center 
  bg-card border border-border">
  <Stethoscope className="h-6 w-6 text-muted-foreground" />
  <p className="text-muted-foreground text-sm">
    Select a patient to view details
  </p>
</div>
```

---

## Animation

Uses GSAP for smooth transitions when switching patients:

```typescript
// Animation sequence
1. Container opacity fade (0.8 â†’ 1)
2. Priority badge slide down (y: -5 â†’ 0)
3. Header fade in
4. Condition badges stagger fade
5. Info rows stagger slide (x: -5 â†’ 0)
```

Duration: 0.2s per element with staggered delays

---

## Usage Example

```tsx
import { ClinicalWorklistPanel } from '@/features/dashboard/components'

export default function ProviderDashboard() {
  return (
    <AppShell persona="provider">
      <ClinicalWorklistPanel patientProfileBasePath="/patients" />
    </AppShell>
  )
}
```

---

## Related Files

| File | Purpose |
|------|---------|
| `ClinicalWorklistPanel.tsx` | Main component |
| `PatientList.tsx` | Patient list with selection |
| `VisitDetails.tsx` | Detail panel |
| `InvertedCorner.tsx` | Decorative corner shapes for selected state |


---

> **Sidebar:** See [`../left-sidebar.md`](../left-sidebar.md) for the shared left sidebar specification.

---

## Source: components/right-sidebar.md

# Right Sidebar Component Specification

> **File:** `apps/web-vite/app/components/shell/RightSidebarDrawer.tsx`
> **Layout shell:** `AppShell`
> **Context provider:** `RightSidebarDrawerProvider`

## Overview

The right sidebar is a floating drawer used by admin and provider shells. Toggle buttons live in `TopNav`. The open panel renders as a `w-[480px]` drawer with `16px` gap on all sides.

## Verified Against

- `apps/web-vite/app/components/shell/RightSidebarDrawer.tsx`
- `apps/web-vite/app/components/shell/AppShell.tsx`
- `apps/web-vite/app/components/shell/CalendarSidebar.tsx`

## Current Structure

```
TopNav (admin/provider only)
└─ action icons
    ├─ assistant toggle
    ├─ calendar toggle
    └─ notifications

RightSidebarDrawer
└─ floating drawer (`w-[480px]`, `right-4 top-[4.5rem] bottom-4`)
    └─ CalendarSidebar
```

## Current Persona Support

| Persona | Panels supported in component | Rendered by `AppShell` |
| --- | --- | --- |
| admin | calendar | yes |
| provider | calendar | yes |
| facilities | none | no |
| fulfillment | none | no |

Implementation note:

- fulfillment billing support exists in the component logic, but the fulfillment shell does not currently mount the drawer

## Drawer Rules

- the rail owns open and close actions
- child sidebar panels should not add their own top-right close button
- panel switching is driven by the drawer context state, not by separate route changes

## Layout Facts

| Element | Value |
| --- | --- |
| Drawer panel width | `w-[480px]` |
| Drawer top offset | `top-[4.5rem]` (72px) |
| Drawer right offset | `right-4` |
| Drawer bottom offset | `bottom-4` |
| Rail rendering | admin and provider only |

## Calendar Panel Specification

### Component
- **Main:** `Calendar` from `@khanect/ui` (react-day-picker based)
- **Wrapper:** `Card`, `CardHeader`, `CardTitle`, `CardContent` from `@khanect/ui`

### Layout
| Property | Value |
|----------|-------|
| Container | `Card` with `flex-1` |
| Card header | `pb-2` compact padding |
| Card content | `p-0` (calendar provides its own padding) |
| Calendar width | 100% of available space |
| Calendar height | Square (matches width) |

### Square Calendar Sizing
The drawer width is `480px` with `p-4` padding, leaving `448px` available content width.

To achieve a square calendar that fits the drawer width:

```tsx
import { useState } from "react";
import { Calendar } from "@khanect/ui";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";

function CalendarPanel() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <div className="flex flex-col h-full p-4">
      <Card className="flex-1">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Calendar</CardTitle>
        </CardHeader>
        <CardContent className="p-0 flex justify-center">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="w-full"
            style={{ "--cell-size": "3.5rem" } as React.CSSProperties}
          />
        </CardContent>
      </Card>
    </div>
  );
}
```

### Sizing Breakdown
| Element | Calculation | Result |
|---------|-------------|--------|
| Drawer width | `w-[480px]` | 480px |
| Drawer padding | `p-4` (16px Ã— 2) | 32px |
| Available width | 480px - 32px | 448px |
| Cell size | `--cell-size: 3.5rem` | 56px |
| 7 columns | 56px Ã— 7 | 392px |
| With gaps | ~8px gaps | ~448px |
| Aspect ratio | width â‰ˆ height | Square |

### Styling Notes
- Use `--cell-size` CSS variable to control day cell dimensions
- Calendar component uses `aspect-square` on day cells by default
- The `w-full` class ensures the calendar expands to fill the Card width
- Remove CardContent padding (`p-0`) to let the calendar handle its own spacing

## Related Files

- `RightSidebarDrawer.tsx`
- `CalendarSidebar.tsx`
- `AppShell.tsx`


---

## Source: dashboard.md

# Admin Dashboard

- Route: `/dashboard`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._admin.dashboard.tsx` (route definition + loader)
  - `apps/web-vite/app/routes/_authenticated._admin.dashboard.lazy.tsx` (inline page component)
- Primary screen entries:
  - `apps/web-vite/app/components/dashboard/DashboardGrid.tsx`
  - `apps/web-vite/app/components/dashboard/DashboardGridItem.tsx`
  - `apps/web-vite/app/components/dashboard/EditModeToolbar.tsx`
  - `apps/web-vite/app/components/dashboard/WidgetPicker.tsx`
  - `apps/web-vite/app/components/dashboard/widgets/registry.ts`
- Layout shell: `AdminSidebar` via `_authenticated._admin.tsx` layout route
- Top navigation: `TopNav.tsx` includes shadcn `Breadcrumb` with home icon, persona crumb, and current page crumb
- Navigation source: `adminSidebarConfig` from `apps/web-vite/app/components/shell/admin-sidebar-config.ts`

## Purpose

Primary admin landing surface for operational overview. The dashboard displays hospital KPIs and operational charts in a fixed 4-column desktop grid with edit-mode support for rearranging, resizing, adding, and removing widgets.

## Current Layout

`DashboardGrid` uses `react-grid-layout` with these active sizing rules:

| Breakpoint | Width | Columns |
|------------|-------|---------|
| `lg` | `>=1024px` | 4 |
| `md` | `>=768px` | 2 |
| `sm` | `<768px` | 1 |

Grid constants:

```tsx
rowHeight={180}
margin={[12, 12]}
containerPadding={[0, 0]}
cols={{ lg: 4, md: 2, sm: 1 }}
```

`DEFAULT_LAYOUT.version` is currently `4`. The query key includes this version and the persisted layout is reset when stored layout version differs from the current default.

### Default Desktop Placement

| Row / Area | Widget | Layout |
|------------|--------|--------|
| Row 1 / col 1 | Total Patients | `x=0, y=0, w=1, h=1` |
| Row 1 / col 2 | Total Staff | `x=1, y=0, w=1, h=1` |
| Row 1 / col 3 | Today's Appointments | `x=2, y=0, w=1, h=1` |
| Row 1 / col 4 | Bed Availability | `x=3, y=0, w=1, h=1` |
| Col 1 / rows 2-5 | Department Occupancy | `x=0, y=1, w=1, h=4` |
| Cols 2-3 / rows 2-3 | Inpatient Trend | `x=1, y=1, w=2, h=2` |
| Col 4 / rows 2-3 | Active Alerts | `x=3, y=1, w=1, h=2` |
| Cols 2-3 / rows 4-5 | Avg. Wait Time | `x=1, y=3, w=2, h=2` |
| Col 4 / rows 4-5 | Department Revenue | `x=3, y=3, w=1, h=2` |

## Widget System

The dashboard uses a registry pattern. Widgets are defined in `apps/web-vite/app/components/dashboard/widgets/registry.ts` and rendered through `DashboardGrid` and `DashboardGridItem`.

| Widget | Component | Current Visualization / Behavior |
|--------|-----------|----------------------------------|
| **Total Patients** | `PatientCountWidget` + `KpiMetricCard` | Compact KPI card with same-height mini bar chart, live statistics query |
| **Total Staff** | `StaffCountWidget` + `KpiMetricCard` | Compact KPI card with mini area chart, live statistics query |
| **Today's Appointments** | `AppointmentsTodayWidget` + `KpiMetricCard` | Compact KPI card with grouped mini bars, live statistics query |
| **Bed Availability** | `BedAvailabilityWidget` + `KpiMetricCard` | Compact KPI card with semicircle gauge from occupied/available/total props |
| **Department Occupancy** | `DepartmentOccupancyCard` | Gauge visualization with department list and view filter |
| **Inpatient Trend** | `InpatientOverviewCard` | 12-month Recharts bar chart with sort/source filters and bar-click detail sheet; footer chips removed |
| **Active Alerts** | `AlertsFeedWidget` | Alert feed card |
| **Avg. Wait Time** | `AverageWaitTimeCard` | Recharts area chart with period filter |
| **Department Revenue** | `DepartmentRevenueCard` | Revenue visualization with period filter and empty/zero-data handling |
| **Recent Activity** | `RecentActivityWidget` | Registry widget available via picker |
| **Patient Vitals** | `PatientVitalsWidget` | Registry widget available via picker |
| **Medication History** | `MedicationHistoryWidget` | Registry widget available via picker |
| **Lab Results** | `LabResultsWidget` | Registry widget available via picker |
| **Inventory Alerts** | `InventoryAlertWidget` | Registry widget available via picker |
| **Health Education** | `HealthEducationWidget` | Registry widget available via picker |

### Widget Card Styling

Dashboard widgets use a node-card-inspired shell, but constrained to the Khanect design tokens rather than bright category colors:

- Outer widget shell: `bg-secondary`, `border-border`, `shadow-none`
- Inner panel: `bg-card`, `border-border`
- Outer shell padding: `p-1.5` (6px)
- Grid gap between widgets: 12px
- No glassmorphism, no backdrop blur, no custom drop shadows
- Widget cards own their visual surface; `DashboardGridItem` does not add normal-mode double-card chrome
- Global widget options menu is provided by `DashboardGridItem` with shadcn-style `DropdownMenu`; menu surface uses warm neutral tokens
- Dashboard select triggers and select content use warm neutral dashboard styling (`bg-secondary`, `border-border`, `shadow-none`)

### KPI Card Pattern

`KpiMetricCard.tsx` provides reusable first-row KPI presentation:

- Title + metric value + trend row
- Mini chart variants: `bars`, `area`, `grouped-bars`, `gauge`
- Patient count uses equal-height bars to match the reference visual pattern
- Semantic trend colors are still allowed for positive/negative states; widget shell color remains warm neutral

## Edit Mode

- `EditModeToolbar` provides toggle edit, reset layout, and open widget picker buttons
- `WidgetPicker` is a dialog for adding/removing widgets from the grid
- Layout changes are debounced and persisted via `useDashboardLayout`
- `DashboardGrid` uses `react-grid-layout` for draggable/resizable widgets
- `DashboardGridItem` shows edit controls only in edit mode; normal mode shows only the widget content and the global options menu

## Inpatient Trend Detail Sheet

Clicking any bar opens a side sheet (`Sheet` component) with:

- Month title with total admissions badge
- Department breakdown with progress bars
- Top 3 primary diagnoses with case counts
- Quick stats grid (Daily Avg, Capacity %, Trend indicator)

Recent cleanup:

- The bottom informational chips — "Peak occupancy is holding above the monthly baseline" and "Updated for ... admissions only" — are removed from the card footer.
- Chart left spacing is tightened with a smaller Y-axis reserved width and no left chart margin.

## Admin Top Navigation Update

`TopNav.tsx` now renders a shadcn `Breadcrumb` in the top bar:

- Home icon crumb (`House`) using warm neutral icon button styling
- Persona crumb derived from route (`Admin`, `Provider`, `Facilities`, `Fulfillment`)
- Current page crumb from `getPageLabel(routeId)`
- Right side remains assistant/calendar toggles and `NotificationCenter`

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._admin.dashboard.tsx` | Route definition with SSR-disabled loader |
| `apps/web-vite/app/routes/_authenticated._admin.dashboard.lazy.tsx` | Inline `DashboardPage` with widget state management |
| `apps/web-vite/app/components/dashboard/DashboardGrid.tsx` | 4/2/1-column responsive grid container using react-grid-layout |
| `apps/web-vite/app/components/dashboard/DashboardGridItem.tsx` | Grid item wrapper, edit overlay, global widget options menu |
| `apps/web-vite/app/components/dashboard/EditModeToolbar.tsx` | Edit mode toggle and layout controls |
| `apps/web-vite/app/components/dashboard/WidgetPicker.tsx` | Widget add/remove dialog |
| `apps/web-vite/app/components/dashboard/widgets/registry.ts` | Widget definitions and mapping |
| `apps/web-vite/app/components/dashboard/widgets/KpiMetricCard.tsx` | Reusable compact KPI/chart card |
| `apps/web-vite/app/components/dashboard/InpatientOverviewCard.tsx` | Bar chart card with sorting, filtering, and detail sheet |
| `apps/web-vite/app/components/dashboard/DepartmentOccupancyCard.tsx` | Gauge visualization with department list |
| `apps/web-vite/app/components/dashboard/AverageWaitTimeCard.tsx` | Area chart for wait time trends |
| `apps/web-vite/app/components/dashboard/DepartmentRevenueCard.tsx` | Revenue visualization and edge-case handling |
| `apps/web-vite/app/lib/dashboard/useDashboardLayout.ts` | Layout persistence hook and versioned default layout |
| `apps/web-vite/app/components/shell/TopNav.tsx` | Top navigation with shadcn breadcrumb and right drawer controls |
| `apps/web-vite/app/components/shell/AdminSidebar.tsx` | Admin layout shell component |
| `apps/web-vite/app/components/shell/admin-sidebar-config.ts` | Admin navigation configuration |
| `@khanect/ui` | shadcn/ui components (Breadcrumb, Card, DropdownMenu, Select, Sheet, ChartContainer) |
| `recharts` | Charting library for data visualizations |

## Technical Implementation Notes

### TanStack Start File-Based Routing

Uses TanStack Router's file-based convention:

- `_authenticated._admin.dashboard.tsx` -> route definition
- `_authenticated._admin.dashboard.lazy.tsx` -> lazy-loaded inline component
- `_authenticated._admin.tsx` -> parent layout (renders `AdminSidebar`)

### Data

Dashboard data is mixed:

- First-row KPI widgets fetch through `statisticsOverviewQueryOptions(createWebRuntime())` where implemented.
- Dashboard layout is persisted via `runtime.dashboardLayout.get()` / `runtime.dashboardLayout.update()`.
- Chart widgets still receive dashboard data from the lazy route/page-level props and local sample datasets where live backend wiring is not present.
- Active alerts are wired through the dashboard widget data flow and the notifications system uses real alert query options elsewhere.

### Visual Design System

Current dashboard visual rules:

- Warm neutral outer shell: `bg-secondary`, `border-border`
- Inner content panel: `bg-card`, `border-border`
- Hairline borders and `shadow-none`
- No glass/blur treatment on dashboard widgets
- 12px grid gap and 6px widget shell inset
- Menu controls use `rounded-md` rather than fully pill-shaped `rounded-full`
- Primary accent remains available for charts/data marks; do not use multiple category shell colors

### Animation & Accessibility

- Entrance animations on supported charts with `prefers-reduced-motion` handling
- Focus-visible rings on interactive controls
- ARIA labels on interactive chart elements and widget option menus
- Top navigation breadcrumb uses semantic shadcn `Breadcrumb` components

### Sheet Positioning Fix

The Sheet component required CSS specificity overrides for proper spacing:

```tsx
className="... data-[side=right]:top-4 data-[side=right]:bottom-4 data-[side=right]:right-2 data-[side=right]:h-auto"
```

The `h-auto` override is critical; without it, `data-[side=right]:h-full` conflicts with bottom positioning.

## Related Docs

- [`../admin/README.md`](./README.md) - Admin screen inventory
- [`../../reference-map/layout-and-shell.md`](../../reference-map/layout-and-shell.md) - Shell architecture
- [`../../spacing-and-layout/README.md`](../../spacing-and-layout/README.md) - Layout tokens and spacing

---

## Source: documents.md

# Admin Documents

- Route: `/documents`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._admin.documents.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._admin.documents.lazy.tsx` (inline `DocumentsPage`)
- Primary screen entry: Inline `DocumentsPage`
- Layout shell: `AdminSidebar` shell

## Purpose

Admin document base for uploaded files, templates, and document-category browsing.

## Composition

The documents page is defined **inline** in the lazy route file. It includes:

- Page header: "Documents" with subtitle "Manage patient and staff documents"
- Loading state card with skeleton content
- Warning alert (when present)
- Empty state card when no documents exist
- Document list with file name, uploader, date, size, and type badge

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._admin.documents.lazy.tsx` | Inline `DocumentsPage` component |
| `apps/web-vite/app/lib/server-fns/documents.ts` | `documentsListQueryOptions` |
| `apps/web-vite/app/components/shell/ContentSkeleton.tsx` | Pending/loading skeleton |
| `@khanect/ui` components: `Alert`, `AlertDescription`, `Badge`, `Card`, `CardContent` |

## Implementation Notes

- Route-local page component; no `components/documents/` directory
- The page fetches documents via `useQuery(documentsListQueryOptions)` with SSR disabled
- File sizes are formatted with a helper function (`B`, `KB`, `MB`, `GB`)
- Document type is displayed as a `Badge` with `variant="outline"`
- Screen behavior should be treated as live only where the component actually implements it; avoid projecting future document workflows into this doc

## Related Docs

- [`../../components/README.md`](../../components/README.md)


---

## Source: patients.md

# Admin Patients

- Routes:
  - `/patients`
  - `/patients/new`
  - `/patients/$id`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx` (inline `PatientsPage`)
  - `apps/web-vite/app/routes/_authenticated._admin.patients.new.tsx` (inline `NewPatientPage`) â€” **no `.lazy.tsx` variant**
  - `apps/web-vite/app/routes/_authenticated._admin.patients.$id.lazy.tsx` (inline `PatientDetailPage`)
- Layout shell: `AdminSidebar` shell

## Purpose

Admin patient workspace covering list management, patient registration, and detailed patient records.

## Current Screen Split

| Route | Page Component | Location | Notes |
| --- | --- | --- | --- |
| `/patients` | `PatientsPage` | inline in `_authenticated._admin.patients.lazy.tsx` | list and search surface |
| `/patients/new` | `NewPatientPage` | inline in `_authenticated._admin.patients.new.tsx` | intake and registration |
| `/patients/$id` | `PatientDetailPage` | inline in `_authenticated._admin.patients.$id.lazy.tsx` | detailed patient view with tabs |

## Key Components

Components are imported from `apps/web-vite/app/components/patient/` (**singular**, not `patients/`):

### List View Components (`/patients`)
- `PatientStatusTabs` - Status filtering tabs (all, active, admitted, discharged, critical)
- `PatientToolbar` - Search, view toggle, filter button, and "Add Patient" button
- `PatientDataTable` - Data table with selection and actions
- `PatientGrid` - Card grid view alternative
- `PatientViewSheet` - Side panel for viewing patient details
- `PatientEditSheet` - Side panel for editing/adding patients

### Detail View Components (`/patients/$id`)
- `PatientDetailHeader` - Header with patient info and quick actions
- `PatientInformationTab` - Patient demographics and info
- `AppointmentHistoryTab` - Historical appointments
- `NextTreatmentTab` - Upcoming treatment plans
- `MedicalRecordTab` - Medical records

### Other Patient Components
- `PatientRecordPageContent` - Standalone record page component (exists in `components/patient/` but not used by admin routes)
- `PatientCard` - Individual patient card for grid view
- `DentalChart` - Odontogram visualization

## Key Dependencies

- `apps/web-vite/app/components/patient/index.ts` - Barrel exports for patient components
- `apps/web-vite/app/components/patient/PatientStatusTabs.tsx`
- `apps/web-vite/app/components/patient/PatientToolbar.tsx`
- `apps/web-vite/app/components/patient/PatientDataTable.tsx`
- `apps/web-vite/app/components/patient/PatientGrid.tsx`
- `apps/web-vite/app/components/patient/PatientViewSheet.tsx`
- `apps/web-vite/app/components/patient/PatientEditSheet.tsx`
- `apps/web-vite/app/components/patient/PatientDetailHeader.tsx`
- `apps/web-vite/app/components/patient/tabs/PatientInformationTab.tsx`
- `apps/web-vite/app/components/patient/tabs/AppointmentHistoryTab.tsx`
- `apps/web-vite/app/components/patient/tabs/NextTreatmentTab.tsx`
- `apps/web-vite/app/components/patient/tabs/MedicalRecordTab.tsx`
- `apps/web-vite/app/components/forms/form-hook.ts` - `useAppForm` (used on `/patients/new`)
- `apps/web-vite/app/components/forms/field.tsx` - `FieldGroup`
- `apps/web-vite/app/lib/server-fns/patients.ts` - Server functions for CRUD
- `apps/web-vite/app/lib/admin-table-queries.ts` - `adminPatientsListQuery`

## Implementation Notes

- All three patient routes define their page components **inline** in the route file; there are no separate `PatientsIndexPageContent`, `NewPatientPageContent`, or `PatientDetailsPageContent` files
- The `/patients/new` route uses `createFileRoute` (not `createLazyFileRoute`) and has no `.lazy.tsx` counterpart
- The `/patients` list view uses URL search params for `status` and `view` state
- Both admin and provider patient routes reuse the same `components/patient/*` components
- Right drawer availability comes from the shell; toggle buttons live in TopNav

## Related Docs

- [`../provider/patients.md`](../provider/patients.md)
- [`../../components/README.md`](../../components/README.md)


---

## Source: README.md

# Admin Screens

Verified against `apps/web-vite/app/routes/` and the shared admin shell files.

## Persona Scope

- route group: `_authenticated/_admin`
- layout route: `apps/web-vite/app/routes/_authenticated._admin.tsx`
- shell component: `apps/web-vite/app/components/shell/AdminSidebar.tsx`
- sidebar config: `apps/web-vite/app/components/shell/admin-sidebar-config.ts`
- right drawer: `apps/web-vite/app/components/shell/RightSidebarDrawer.tsx`

## Route Inventory

| Route | Route File | Primary Component | Owning Feature | Right Drawer | Doc Status |
|-------|------------|-------------------|----------------|--------------|------------|
| `/dashboard` | `_authenticated._admin.dashboard.lazy.tsx` | Inline `DashboardPage` with widget grid | dashboard | available | documented |
| `/patients` | `_authenticated._admin.patients.lazy.tsx` | Inline `PatientsPage` with patient list UI | patients | available | documented |
| `/patients/new` | `_authenticated._admin.patients.new.tsx` | Inline `NewPatientPage` registration form | patients | available | documented |
| `/patients/$id` | `_authenticated._admin.patients.$id.lazy.tsx` | Inline `PatientDetailPage` with tabs | patients | available | documented |
| `/schedule` | `_authenticated._admin.schedule.lazy.tsx` | `SchedulePageContent` | schedule | visible (content area uses `overflow-hidden`) | documented |
| `/tasks` | `_authenticated._admin.tasks.tsx` | Admin tasks route | tasks | available | needs detail doc |
| `/facilities/beds` | `_authenticated._admin.facilities.tsx` | Admin bed board/facilities route | facilities | available | needs detail doc |
| `/staff` | `_authenticated._admin.staff.lazy.tsx` | Inline `StaffPage` with staff management UI | staff | available | documented |
| `/billing` | `_authenticated._admin.billing.lazy.tsx` | Inline `BillingPage` with tabs for bills/payments/claims | billing | available | documented |
| `/statistics` | `_authenticated._admin.statistics.lazy.tsx` | Inline `StatisticsPage` with reporting dashboard | statistics | available | documented |
| `/engagement/timeline` | `_authenticated._admin.engagement.timeline.lazy.tsx` | Health timeline page | engagement | available | needs detail doc |
| `/engagement/reminders` | `_authenticated._admin.engagement.reminders.lazy.tsx` | Reminders manager | engagement | available | needs detail doc |
| `/engagement/education` | `_authenticated._admin.engagement.education.lazy.tsx` | Education manager | engagement | available | needs detail doc |
| `/referrals` | `_authenticated._admin.referrals.lazy.tsx` | Referrals page | engagement | available | needs detail doc |
| `/compliance` | `_authenticated._admin.compliance.lazy.tsx` | Inline `CompliancePage` | compliance | available | documented |
| `/compliance/consents` | `_authenticated._admin.compliance.consents.lazy.tsx` | Consent manager | compliance | available | needs detail doc |
| `/compliance/audit-logs` | `_authenticated._admin.compliance.audit-logs.lazy.tsx` | Audit log viewer | compliance | available | needs detail doc |
| `/compliance/anonymization` | `_authenticated._admin.compliance.anonymization.lazy.tsx` | Anonymization manager | compliance | available | needs detail doc |
| `/ai-insights` | `_authenticated._admin.ai-insights.lazy.tsx` | AI insights page | ai-tools | available | needs detail doc |
| `/ai-assistant` | `_authenticated._admin.ai-assistant.lazy.tsx` | Inline `AIAssistantPage` | ai-tools | available | documented |
| `/documents` | `_authenticated._admin.documents.lazy.tsx` | Inline `DocumentsPage` | documents | available | documented |
| `/api-docs` | `_authenticated._admin.api-docs.lazy.tsx` | Inline `APIDocsPage` | ai-tools | available | documented |
| `/settings` | `_authenticated._admin.settings.tsx` | Inline `SettingsPage` | settings | available | documented |
| `/alert-rules` | `_authenticated._admin.alert-rules.lazy.tsx` | Smart alert rules page | alerts | available | needs detail doc |

## Navigation Notes

- `adminSidebarConfig` defines navigation with **8 General items + 3 dropdown groups**
- General items: Dashboard, Patients, Schedule, Tasks, Bed Board, Staff, Billing, Statistics
- Dropdown groups: Engagement (Health Timeline, Reminders, Education, Referrals), Compliance (Compliance, Consents, Audit Logs, Anonymization), AI & Tools (AI Insights, AI Assistant, Documents, API Docs)
- Additional admin routes such as `/settings` and `/alert-rules` exist but are not primary General nav items
- All routes listed above exist in the codebase; rows marked `needs detail doc` need fuller screen-level prose if they become design handoff targets

## Shared Shell Notes

- `AdminSidebar` renders the navigation rail and account menu
- `TopNav` renders the shadcn breadcrumb in the top bar: home icon, persona, current page
- The right drawer is available for all admin routes via the `_authenticated._admin.tsx` layout
- Route-level components can choose to use or hide the right drawer
- `/compliance`, `/api-docs`, and `/ai-assistant` may wrap additional layout components internally

## Dashboard Widget Components

The dashboard route renders an editable widget grid. The following widget components are registered in `apps/web-vite/app/components/dashboard/widgets/registry.ts`:

| Component | File | Description |
|-----------|------|-------------|
| `KpiMetricCard` | `apps/web-vite/app/components/dashboard/widgets/KpiMetricCard.tsx` | Reusable compact KPI card for first-row mini charts |
| `PatientCountWidget` | `apps/web-vite/app/components/dashboard/widgets/PatientCountWidget.tsx` | Total Patients KPI with same-height mini bars |
| `StaffCountWidget` | `apps/web-vite/app/components/dashboard/widgets/StaffCountWidget.tsx` | Total Staff KPI with mini area chart |
| `AppointmentsTodayWidget` | `apps/web-vite/app/components/dashboard/widgets/AppointmentsTodayWidget.tsx` | Today's Appointments KPI with grouped mini bars |
| `BedAvailabilityWidget` | `apps/web-vite/app/components/dashboard/widgets/BedAvailabilityWidget.tsx` | Bed Availability KPI with semicircle gauge |
| `InpatientOverviewCard` | `apps/web-vite/app/components/dashboard/InpatientOverviewCard.tsx` | 12-month bar chart with sorting, filtering, and detail sheet; no bottom status chips |
| `DepartmentOccupancyCard` | `apps/web-vite/app/components/dashboard/DepartmentOccupancyCard.tsx` | Gauge visualization with department occupancy list |
| `AverageWaitTimeCard` | `apps/web-vite/app/components/dashboard/AverageWaitTimeCard.tsx` | Area chart for wait time trends by period |
| `DepartmentRevenueCard` | `apps/web-vite/app/components/dashboard/DepartmentRevenueCard.tsx` | Revenue visualization with zero/empty data handling |
| `AlertsFeedWidget` | `apps/web-vite/app/components/dashboard/widgets/AlertsFeedWidget.tsx` | Active alerts feed |
| `RecentActivityWidget` | `apps/web-vite/app/components/dashboard/widgets/RecentActivityWidget.tsx` | Optional recent activity feed via picker |
| `PatientVitalsWidget` | `apps/web-vite/app/components/dashboard/widgets/PatientVitalsWidget.tsx` | Optional patient vitals summary via picker |
| `MedicationHistoryWidget` | `apps/web-vite/app/components/dashboard/widgets/MedicationHistoryWidget.tsx` | Optional medication history widget via picker |
| `LabResultsWidget` | `apps/web-vite/app/components/dashboard/widgets/LabResultsWidget.tsx` | Optional lab results widget via picker |
| `InventoryAlertWidget` | `apps/web-vite/app/components/dashboard/widgets/InventoryAlertWidget.tsx` | Optional inventory alerts widget via picker |
| `HealthEducationWidget` | `apps/web-vite/app/components/dashboard/widgets/HealthEducationWidget.tsx` | Optional health education widget via picker |

These widgets are rendered inside the 4/2/1-column `DashboardGrid`, wrapped by `DashboardGridItem`, and managed via versioned `useDashboardLayout`. The normal-mode widget shell uses warm neutral `bg-secondary` with 6px inset and 12px inter-widget grid gap.

## Screen Docs

- [`dashboard.md`](./dashboard.md)
- [`patients.md`](./patients.md)
- [`schedule.md`](./schedule.md)
- [`statistics.md`](./statistics.md)
- [`billing.md`](./billing.md)
- [`documents.md`](./documents.md)
- [`staff.md`](./staff.md)
- [`settings.md`](./settings.md)
- [`compliance.md`](./compliance.md)
- [`api-docs.md`](./api-docs.md)
- [`ai-assistant.md`](./ai-assistant.md)


---

## Source: schedule.md

# Admin Schedule

- Route: `/schedule`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._admin.schedule.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._admin.schedule.lazy.tsx` (inline `SchedulePage`)
- Primary screen entry: `apps/web-vite/app/components/schedule/SchedulePageContent.tsx`
- Layout shell: `AdminSidebar` shell

## Purpose

Shared schedule workspace reused across multiple personas, with the admin route acting as the hospital-wide schedule view.

## Key Dependencies

- `apps/web-vite/app/components/schedule/SchedulePageContent.tsx`
- `apps/web-vite/app/components/schedule/ScheduleHeader.tsx`
- `apps/web-vite/app/components/schedule/DayTimelineView.tsx`
- `apps/web-vite/app/components/schedule/WeekTimelineView.tsx`
- `apps/web-vite/app/components/schedule/MonthTimelineView.tsx`
- `apps/web-vite/app/components/schedule/CurrentTimeIndicator.tsx`
- `apps/web-vite/app/components/schedule/ScheduleStats.tsx`
- `apps/web-vite/app/components/schedule/AppointmentDetailSheet.tsx`

## Implementation Notes

- The admin shell applies special overflow handling to `/schedule`
- The route defines `SchedulePage` inline which simply renders `<SchedulePageContent />`
- This route uses the same `SchedulePageContent` component reused by provider, facilities, and fulfillment schedule pages
- Schedule cards and statuses now follow semantic and chart-token guidance documented elsewhere in `docs/reference`

## Related Docs

- [`../provider/schedule.md`](../provider/schedule.md)
- [`../facilities/schedule.md`](../facilities/schedule.md)
- [`../fulfillment/schedule.md`](../fulfillment/schedule.md)


---

## Source: settings.md

# Admin Settings

- Route: `/settings`
- Route group: `_authenticated/_admin`
- Route file: `apps/web-vite/app/routes/_authenticated._admin.settings.tsx`
- Primary component: Inline `SettingsPage`
- Layout shell: `AdminSidebar`

## Purpose

Shared settings workspace for profile, appearance, and account preferences. Admin usage acts as the main settings reference surface.

## Composition

### Settings Page Structure

The settings page displays a left sidebar navigation and right content area:

**Left Sidebar Navigation** (`w-64`)
- Account, General, Appearance, Notifications, Reminders, Integrations, Upgrade to Pro
- Active state highlighting with `bg-muted`

**Right Content** (`max-w-2xl`)

#### 1. Account Settings Card
- Full name field (via `useAppForm` + `AppField`)
- Save changes button with loading state
- Error alert (destructive variant)
- Success confirmation alert

#### 2. Appearance Settings Card

**Theme Selector**
- Light, Dark, System theme cards with visual previews
- Instant application via `useTheme`

**Accent Color Selector**
- 4 color options: Blue, Green, Purple, Orange
- Visual preview circles using actual OKLCH color values
- Selected state: `border-primary ring-2 ring-primary ring-offset-2`
- Instant theme application via `data-theme` attribute
- Persists to localStorage

**Font Style Selector**
- 3 options: Default (sans), Rounded, Serif
- Visual preview with actual font rendering

#### 3. Placeholder Sections
- General, Notifications, Reminders, Integrations, Upgrade to Pro â€” all show "Coming Soon" placeholder cards

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._admin.settings.tsx` | Inline `SettingsPage`, `AccountSettings`, `AppearanceSettings`, `PlaceholderSettings`, `ThemeCard` |
| `apps/web-vite/app/lib/theme/theme-provider.tsx` | Theme context with `useTheme` hook |
| `apps/web-vite/app/lib/theme/index.ts` | Barrel exports |
| `apps/web-vite/app/components/forms/form-hook.ts` | `useAppForm` hook |
| `apps/web-vite/app/components/forms/field.tsx` | `FieldGroup` component |
| `apps/web-vite/app/lib/server-fns/settings.ts` | `getProfileServerFn`, `updateProfileServerFn` |
| `apps/web-vite/app/routes/__root.tsx` | ThemeProvider wrapper + hydration script |
| `apps/web-vite/app/globals.css` | Theme CSS variables |
| `packages/ui/src/styles/globals.css` | Shared theme CSS variables |

## Theme System Architecture

### CSS Variables

Themes use data attributes with CSS custom properties (OKLCH color space):

```css
/* Default (Emerald) - :root */
--primary: oklch(0.508 0.118 165.612);
--primary-foreground: oklch(0.979 0.021 166.113);
--chart-1: oklch(0.87 0 0);
/* ... */

/* Sky Theme - Light */
[data-theme="sky"] {
  --primary: oklch(0.539 0.128 234.462);
  --chart-1: oklch(0.75 0.12 230);
  /* ... */
}

/* Sky Theme - Dark */
[data-theme="sky"].dark {
  --primary: oklch(0.588 0.158 241.97);
  /* ... */
}

/* Teal Theme - Light */
[data-theme="teal"] {
  --primary: oklch(0.511 0.096 186.391);
  --chart-1: oklch(0.75 0.12 185);
  /* ... */
}

/* Teal Theme - Dark */
[data-theme="teal"].dark {
  --primary: oklch(0.537 0.116 190.32);
  /* ... */
}
```

### Dark Mode

Dark mode toggles the `.dark` class on `<html>`:

```css
.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  /* ... dark tokens */
}
```

### Theme Provider

The `ThemeProvider` component:
- **Synchronous initialization**: Reads localStorage during state init (not useEffect) to prevent FOUT
- **System preference detection**: Uses `window.matchMedia('(prefers-color-scheme: dark)')` as default
- **System change listener**: Watches for OS theme changes (only when no stored preference)
- **Persistence**: Saves to localStorage under key `khanect-theme`
- **Application**: Sets `data-theme` attribute and `dark` class on `document.documentElement`

### Hydration Safety

Inline script in `__root.tsx` head applies theme before React hydration:

```tsx
scripts: [{
  type: "text/javascript",
  children: `(function() {
    try {
      const stored = localStorage.getItem('khanect-theme');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.accent) document.documentElement.setAttribute('data-theme', parsed.accent);
        if (parsed.isDark) document.documentElement.classList.add('dark');
      } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.classList.add('dark');
      }
    } catch (e) {}
  })();`
}]
```

This prevents:
- Flash of wrong theme (FOUT)
- React hydration mismatches
- Delayed theme application

## Implementation Notes

- **The settings page component is inline** in `_authenticated._admin.settings.tsx`
- Settings is a shared feature reused by admin, provider, facilities, and fulfillment routes
- Semantic color behavior owned by token contract in `globals.css`
- Theme changes apply immediately without page reload
- Color previews use inline styles with actual OKLCH values (not Tailwind classes)
- Uses `"use client"` directive for client-only theme logic
- `form-hook.ts` is `.ts`, not `.tsx`

## UI/UX Patterns (shadcn)

### Component Usage
- **Card**: Full composition (`CardHeader`, `CardTitle`, `CardDescription`, `CardContent`)
- **Switch**: Dark mode toggle with `aria-label`
- **Label**: With `htmlFor` linking to control id
- **Separator**: Visual divider between sections
- **Custom buttons**: Theme selector with `role="radio"` and `aria-checked`

### Accessibility
- Switch has `aria-label` for screen readers
- Theme buttons have `role="radio"` with `aria-checked` state
- Focus rings visible via `focus-visible:ring-2`
- Label associations via `htmlFor` + `id`
- Keyboard navigation support for theme selection

## Technical Stack

| Layer | Technology |
|-------|------------|
| Build Tool | vp (Vite Plus) |
| Framework | TanStack Start + TanStack Router |
| Components | shadcn/ui with Base UI |
| Styling | Tailwind CSS v4 + OKLCH colors |
| State | React Context + localStorage |

## Related Docs

- [`../../color-and-theme/README.md`](../../color-and-theme/README.md) - Color tokens and theme contract
- [`../provider/settings.md`](../provider/settings.md)
- [`../facilities/settings.md`](../facilities/settings.md)
- [`../fulfillment/settings.md`](../fulfillment/settings.md)


---

## Source: staff.md

# Admin Staff

- Route: `/_authenticated/_admin/staff`
- Route file: `apps/web-vite/app/routes/_authenticated._admin.staff.tsx`
- Lazy route file: `apps/web-vite/app/routes/_authenticated._admin.staff.lazy.tsx`
- Layout: Admin shell with sidebar

## Purpose

Admin staff management page for viewing, filtering, and managing hospital personnel across all roles.

## Key Components

### Main Components
- `StaffPersonaTabs` - Pill-style tabs for filtering by role (All, Admin, Provider, Fulfillment, Facilities)
- `StaffToolbar` - Search, view toggle (table/grid), filter button, and "Add Staff" button
- `StaffDataTable` - Data table with columns: ID, Name, Job Title, Email, Phone, Status, Nationality, Location, Actions
- `StaffGrid` - Card grid view alternative to table
- `ViewToggle` - Toggle between table and grid views
- `StaffViewSheet` - Side panel sheet for viewing staff details (opens on row/card click)
- `StaffEditSheet` - Side panel sheet for editing staff details

### Component Locations
- `apps/web-vite/app/components/staff/StaffPersonaTabs.tsx`
- `apps/web-vite/app/components/staff/StaffToolbar.tsx`
- `apps/web-vite/app/components/staff/StaffDataTable.tsx`
- `apps/web-vite/app/components/staff/StaffGrid.tsx`
- `apps/web-vite/app/components/staff/StaffCard.tsx`
- `apps/web-vite/app/components/staff/ViewToggle.tsx`
- `apps/web-vite/app/components/staff/StaffViewSheet.tsx`
- `apps/web-vite/app/components/staff/StaffEditSheet.tsx`
- `apps/web-vite/app/components/staff/StaffDetailSheet.tsx` â€” **exists but unused** by the admin route
- `apps/web-vite/app/components/staff/StaffSearchBar.tsx`
- `apps/web-vite/app/components/staff/StaffStatsCard.tsx`
- `apps/web-vite/app/components/staff/StaffStatusTabs.tsx`
- `apps/web-vite/app/components/staff/StaffTabs.tsx`
- `apps/web-vite/app/components/staff/StaffActions.tsx`
- `apps/web-vite/app/components/staff/index.ts` â€” barrel exports

## UI Components (shadcn/ui)

All UI components are from `@khanect/ui` (shared shadcn/ui package):

- `Tabs`, `TabsList`, `TabsTrigger` - Role filtering tabs (variant="default" for pill style)
- `Button` - Filter button, Add Staff button, action buttons
- `Input` - Search input field
- `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableCell`, `TableHead` - Data table
- `Checkbox` - Row selection
- `Avatar`, `AvatarFallback` - User avatars with initials
- `Badge` - Role badges
- `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem` - Action menus
- `Sheet`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription` - Staff detail side panel

## Icons

Phosphor icons from `@/components/icons/phosphor`:
- `Users` - All Staff tab
- `Shield` - Admin tab
- `Stethoscope` - Provider tab
- `Package` - Fulfillment tab
- `Building` - Facilities tab
- `MagnifyingGlass` - Search icon
- `List`, `GridFour` - View toggle icons
- `Faders` - Filter button icon
- `Plus` - Add Staff button icon
- `Heart` - Favorite action
- `DotsThree` - More actions menu
- `Pencil`, `Trash`, `Envelope` - Edit, Delete, Email actions
- `MapPin`, `Calendar` - Location and join date icons in detail sheet
- `X`, `Check`, `User`, `Briefcase` - Edit mode icons

## URL State

The page uses URL search params for state:
- `?persona=all|admin|provider|fulfillment|facilities` - Active role filter
- `?view=table|grid` - View mode

## Data Flow

1. Fetches staff data via `useSuspenseQuery(adminStaffListQuery())`
2. Enhances data with UI-specific fields (job_title, phone, status, nationality, location)
3. Filters by selected persona/role
4. Filters by search query
5. Renders either table or grid view based on `viewMode`
6. Clicking a staff row/card opens the `StaffViewSheet` with full staff information
7. Edit mode opens `StaffEditSheet`

## Features

- **Role-based filtering**: Filter staff by their role (Admin, Provider, Fulfillment, Facilities)
- **Search**: Real-time search by name, email, or role
- **View modes**: Toggle between table and card grid views
- **Selection**: Checkbox selection for bulk actions
- **Favorites**: Heart icon to mark favorite staff members
- **Actions**: Edit, Delete, Email via dropdown menu
- **Staff View Sheet**: Click any row or card to open a side panel with full staff details including contact info, status, nationality, and quick action buttons
- **Staff Edit Sheet**: Inline editing of staff details
- **Status indicators**: Colored dots for Active (green), Onboarding (blue), Terminated (red)
- **Nationality flags**: Country flag emojis displayed

## Staff View Sheet

The `StaffViewSheet` component slides in from the right side when a staff member is clicked:

- **Profile Header**: Avatar with initials, full name, job title, role badge, and status indicator
- **Contact Information**: Email, phone, and location with icon labels
- **Additional Details**: Nationality (with flag), join date, and department
- **Staff ID**: Displays full staff ID with access level badge
- **Actions Footer**: Email, Edit, and Delete buttons

## Staff Edit Sheet

The `StaffEditSheet` component provides inline editing:
- **Name Fields**: First name and last name
- **Job Title**: Text input
- **Status**: Dropdown select (Active/Onboarding/Terminated)
- **Contact**: Email and role inputs
- **Action Buttons**: Cancel (reverts changes) and Save (applies changes)

## Important Notes

- The admin route imports `StaffViewSheet` and `StaffEditSheet` â€” **not** `StaffDetailSheet`
- `StaffDetailSheet.tsx` exists in the components directory but is **unused** by the admin staff route
- The route defines its page component **inline** in `_authenticated._admin.staff.lazy.tsx`

## Related

- Staff data contracts: `packages/data-layer/src/contracts/staff.ts`
- Staff table component: `apps/web-vite/app/components/tables/staff-table.tsx`


---

## Source: statistics.md

# Admin Statistics

- Route: `/statistics`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._admin.statistics.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._admin.statistics.lazy.tsx` (inline `StatisticsPage`)
- Primary screen entries:
  - Inline `StatisticsPage` with inline `Sparkline` helper
  - `apps/web-vite/app/components/statistics/StatisticsReportsDashboard.tsx`
  - `apps/web-vite/app/lib/server/statistics-data.ts`
  - `apps/web-vite/app/lib/statistics/reporting-view-model.ts`
- Layout shell: `AppShell persona="admin"`

## Purpose

Tenant-scoped reporting hub for operational personas, department health, finance, and compliance. This is the sole admin reporting workspace â€” the former `/analytics` executive view has been merged in.

## Key Dependencies

- `apps/web-vite/app/routes/_authenticated._admin.statistics.lazy.tsx` - Inline page with header, filters, insight strip, and dashboard
- `apps/web-vite/app/components/statistics/StatisticsReportsDashboard.tsx`
- `apps/web-vite/app/lib/server-fns/statistics.ts` - Server functions and queries
- `apps/web-vite/app/lib/statistics/reporting-view-model.ts` - Report data builder
- `apps/web-vite/app/lib/statistics/export.ts` - CSV export utilities
- `@khanect/ui` chart, tabs, table, select, card, badge, skeleton, and button primitives
- `recharts` for sparkline mini-charts in insight strip

## Implementation Notes

- `/statistics` is the sole admin reporting destination (the former `/analytics` route has been merged in)
- **The page component is inline** in the lazy route file, with an inline `Sparkline` helper component for the insight strip
- **Compact header layout:** page title, Live badge, Refresh/Export actions, and inline filters (date range, persona, department selects) are all rendered in two tight rows at the top of the page â€” not inside the dashboard component
- **Executive insight strip:** 3 compact horizontal pills (collection rate, operational risk, service pressure) with semantic color-coded left borders (`success`, `destructive`, `info`), inline sparkline mini-charts, and hover-lift micro-interaction
- The `StatisticsReportsDashboard` component runs in `headless` mode â€” it skips its own card header and renders only the collapsible exports section and the 4-tab dashboard (Overview, Personas, Departments, Finance)
- Filters support client-side persona/department slicing against the loaded reporting payload
- Loading state uses `Skeleton` components matching the compact layout
- KPI cards and charts follow semantic/chart token guidance rather than raw palette classes

## Related Docs

- [`../../08-design-system-quick-reference.md`](../../08-design-system-quick-reference.md)
- [`../admin/README.md`](./README.md)
