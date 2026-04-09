# Admin Dashboard

- Route: `/dashboard`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/src/routes/_authenticated._admin.dashboard.tsx` (route definition + loader)
  - `apps/web-vite/src/routes/_authenticated._admin.dashboard.lazy.tsx` (page component)
- Primary screen entries:
  - `apps/web-vite/src/components/dashboard/InpatientOverviewCard.tsx`
  - `apps/web-vite/src/components/dashboard/DepartmentOccupancyCard.tsx`
  - `apps/web-vite/src/components/dashboard/AverageWaitTimeCard.tsx`
  - `apps/web-vite/src/components/dashboard/DepartmentRevenueCard.tsx`
- Layout shell: `AdminSidebar` via `_authenticated._admin.tsx` layout route
- Navigation source: `adminSidebarConfig` from `apps/web-vite/src/components/shell/admin-sidebar-config.ts`

## Purpose

Primary admin landing surface for operational overview. Displays real-time hospital KPIs through four interactive dashboard cards and a summary stats row.

## Composition

### Page Layout Structure

```
┌─────────────────────────────────────────────────────────────┐
│  Admin Dashboard                                            │
│  Real-time hospital operations at a glance.                 │
├─────────────────────────────────────────────────────────────┤
│  [Total Patients] [Total Staff] [Bed Availability]         │  ← Stats Row (3 simple cards)
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌──────────────────────────────┐    │
│  │                  │  │                              │    │
│  │  Department      │  │  Inpatient Trend            │    │
│  │  Occupancy       │  │  (Bar chart w/ sort/filter) │    │
│  │  (Gauge + list)  │  │                              │    │
│  │                  │  ├──────────────────────────────┤    │
│  │                  │  │  [Avg Wait Time] [Revenue]   │    │
│  │                  │  │  (Area chart)   (Circles)    │    │
│  └──────────────────┘  └──────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

### Dashboard Cards

| Card | Component | Visualization | Interactivity |
|------|-----------|---------------|---------------|
| **Inpatient Trend** | `InpatientOverviewCard` | 12-month bar chart (Recharts) | Sort dropdown (month/value), Source filter, Click bar → detail sheet |
| **Department Occupancy** | `DepartmentOccupancyCard` | Semi-circular gauge + department list | View filter dropdown (All/Critical/General/Pediatrics) |
| **Avg. Wait Time** | `AverageWaitTimeCard` | Area chart with gradient fill | Period dropdown (This Week/Last Week/Last Month) |
| **Revenue by Dept.** | `DepartmentRevenueCard` | Concentric circles (bubble chart) | Period dropdown (Month/Quarter/Year) |

### Stats Row

Three simple metric cards above the main grid:
- **Total Patients** - Fetched from `patientsListQueryOptions`, displays patient count
- **Total Staff** - Fetched from `staffListQueryOptions`, displays staff count  
- **Bed Availability** - Static display: "68 / 120"

### Inpatient Trend Detail Sheet

Clicking any bar opens a side sheet (`Sheet` component) with:
- Month title with total admissions badge
- Department breakdown with progress bars
- Top 3 primary diagnoses with case counts
- Quick stats grid (Daily Avg, Capacity %, Trend indicator)

Sheet specs:
- Width: 750px (custom override: `data-[side=right]:sm:max-w-[750px]`)
- Positioned: `top-4 bottom-4 right-2` with `h-auto` for proper spacing
- Scrollable content sections

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/src/routes/_authenticated._admin.dashboard.tsx` | Route definition with SSR-disabled loader |
| `apps/web-vite/src/routes/_authenticated._admin.dashboard.lazy.tsx` | Page component with data fetching and layout |
| `apps/web-vite/src/components/dashboard/InpatientOverviewCard.tsx` | Bar chart card with sorting, filtering, and detail sheet |
| `apps/web-vite/src/components/dashboard/DepartmentOccupancyCard.tsx` | Gauge visualization with department list |
| `apps/web-vite/src/components/dashboard/AverageWaitTimeCard.tsx` | Area chart for wait time trends |
| `apps/web-vite/src/components/dashboard/DepartmentRevenueCard.tsx` | Concentric circles revenue visualization |
| `apps/web-vite/src/components/shell/AdminSidebar.tsx` | Layout shell component |
| `apps/web-vite/src/components/shell/admin-sidebar-config.ts` | Navigation configuration |
| `@khanect/data-layer` | TanStack Query hooks for patients/staff data |
| `@khanect/ui` | shadcn/ui components (Card, Select, Sheet, ChartContainer) |
| `recharts` | Charting library for data visualizations |

## Technical Implementation Notes

### TanStack Start File-Based Routing

Uses TanStack Router's file-based convention:
- `_authenticated._admin.dashboard.tsx` → route definition
- `_authenticated._admin.dashboard.lazy.tsx` → lazy-loaded component
- `_authenticated._admin.tsx` → parent layout (renders `AdminSidebar`)

### Data Fetching Pattern

Dashboard uses client-side data fetching only (SSR disabled for auth-required data):

```tsx
const { data: patientsResult } = useQuery({
  ...patientsListQueryOptions(webRuntime),
  enabled: typeof window !== 'undefined', // Skip SSR
});
```

This bypasses the VPS → Supabase connectivity issue during SSR.

### Visual Design System

All cards use consistent styling:
- `border-transparent ring-0` - clean borders
- `bg-background/80` - semi-transparent background
- `shadow-[0_0_24px_rgba(15,23,42,0.08)]` - subtle elevation
- `backdrop-blur-sm` - glassmorphism effect
- Primary accent: emerald (`var(--primary)`)

### Animation & Accessibility

- Entrance animations on bars (staggered, 800ms duration)
- `prefers-reduced-motion` support for all animations
- Focus-visible rings on interactive elements
- Minimum 44px touch targets
- ARIA labels on interactive chart elements

### Sheet Positioning Fix

The Sheet component required CSS specificity overrides for proper spacing:
```tsx
className="... data-[side=right]:top-4 data-[side=right]:bottom-4 data-[side=right]:right-2 data-[side=right]:h-auto"
```
The `h-auto` override is critical - without it, `data-[side=right]:h-full` conflicts with bottom positioning.

## Related Docs

- [`../admin/README.md`](./README.md) - Admin screen inventory
- [`../../reference-map/layout-and-shell.md`](../../reference-map/layout-and-shell.md) - Shell architecture
- [`../../spacing-and-layout/README.md`](../../spacing-and-layout/README.md) - Layout tokens and spacing
