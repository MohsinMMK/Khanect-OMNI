# Admin Dashboard

- Route: `/dashboard`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._admin.dashboard.tsx` (route definition + loader)
  - `apps/web-vite/app/routes/_authenticated._admin.dashboard.lazy.tsx` (inline page component)
- Primary screen entries:
  - `apps/web-vite/app/components/dashboard/DashboardGrid.tsx`
  - `apps/web-vite/app/components/dashboard/EditModeToolbar.tsx`
  - `apps/web-vite/app/components/dashboard/WidgetPicker.tsx`
  - `apps/web-vite/app/components/dashboard/widgets/registry.tsx`
- Layout shell: `AdminSidebar` via `_authenticated._admin.tsx` layout route
- Navigation source: `adminSidebarConfig` from `apps/web-vite/app/components/shell/admin-sidebar-config.ts`

## Purpose

Primary admin landing surface for operational overview. Displays real-time hospital KPIs through an editable widget grid system. Users can toggle edit mode to rearrange, add, or remove widgets.

## Composition

### Page Layout Structure

```
┌─────────────────────────────────────────────────────────────┐
│  Admin Dashboard                                    [Edit]  │
│  Real-time hospital operations at a glance.                 │
├─────────────────────────────────────────────────────────────┤
│  ┌───────────────────────────────────────────────────────┐  │
│  │                                                       │  │
│  │  Editable Widget Grid (react-grid-layout)             │  │
│  │  - Inpatient Trend (bar chart)                        │  │
│  │  - Department Occupancy (gauge + list)                │  │
│  │  - Avg Wait Time (area chart)                         │  │
│  │  - Revenue by Dept (concentric circles)               │  │
│  │  - Stats Row (bed availability)                       │  │
│  │                                                       │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Widget System

The dashboard uses a widget registry pattern. Widgets are defined in `apps/web-vite/app/components/dashboard/widgets/registry.tsx` and rendered through `DashboardGrid`.

| Widget | Component | Visualization | Interactivity |
|--------|-----------|---------------|---------------|
| **Inpatient Trend** | `InpatientOverviewCard` | 12-month bar chart (Recharts) | Sort dropdown (month/value), Source filter, Click bar → detail sheet |
| **Department Occupancy** | `DepartmentOccupancyCard` | Semi-circular gauge + department list | View filter dropdown (All/Critical/General/Pediatrics) |
| **Avg. Wait Time** | `AverageWaitTimeCard` | Area chart with gradient fill | Period dropdown (This Week/Last Week/Last Month) |
| **Revenue by Dept.** | `DepartmentRevenueCard` | Concentric circles (bubble chart) | Period dropdown (Month/Quarter/Year) |
| **Stats Row** | `StatsRowWidget` | 3 simple metric cards | Static display |

### Edit Mode

- `EditModeToolbar` provides toggle edit, reset layout, and open widget picker buttons
- `WidgetPicker` is a dialog for adding/removing widgets from the grid
- Layout changes are debounced (800ms) and persisted via `useDashboardLayout`
- `DashboardGrid` uses `react-grid-layout` for draggable/resizable widgets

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
| `apps/web-vite/app/routes/_authenticated._admin.dashboard.tsx` | Route definition with SSR-disabled loader |
| `apps/web-vite/app/routes/_authenticated._admin.dashboard.lazy.tsx` | Inline `DashboardPage` with widget state management |
| `apps/web-vite/app/components/dashboard/DashboardGrid.tsx` | Grid layout container using react-grid-layout |
| `apps/web-vite/app/components/dashboard/EditModeToolbar.tsx` | Edit mode toggle and layout controls |
| `apps/web-vite/app/components/dashboard/WidgetPicker.tsx` | Widget add/remove dialog |
| `apps/web-vite/app/components/dashboard/widgets/registry.tsx` | Widget definitions and mapping |
| `apps/web-vite/app/components/dashboard/InpatientOverviewCard.tsx` | Bar chart card with sorting, filtering, and detail sheet |
| `apps/web-vite/app/components/dashboard/DepartmentOccupancyCard.tsx` | Gauge visualization with department list |
| `apps/web-vite/app/components/dashboard/AverageWaitTimeCard.tsx` | Area chart for wait time trends |
| `apps/web-vite/app/components/dashboard/DepartmentRevenueCard.tsx` | Concentric circles revenue visualization |
| `apps/web-vite/app/lib/dashboard/useDashboardLayout.ts` | Layout persistence hook |
| `apps/web-vite/app/components/shell/AdminSidebar.tsx` | Layout shell component |
| `apps/web-vite/app/components/shell/admin-sidebar-config.ts` | Navigation configuration |
| `@khanect/ui` | shadcn/ui components (Card, Select, Sheet, ChartContainer) |
| `recharts` | Charting library for data visualizations |

## Technical Implementation Notes

### TanStack Start File-Based Routing

Uses TanStack Router's file-based convention:
- `_authenticated._admin.dashboard.tsx` → route definition
- `_authenticated._admin.dashboard.lazy.tsx` → lazy-loaded inline component
- `_authenticated._admin.tsx` → parent layout (renders `AdminSidebar`)

### Data

Dashboard currently uses static mock data defined inline in the lazy route file:
- `PATIENT_DATA` - 12 months of inpatient counts
- `DEPARTMENT_OCCUPANCY` - ICU, Emergency, Surgery, Pediatrics occupancy
- `WAIT_TIME_DATA` - Wait times by period (this-week, last-week, last-month)
- `DEPARTMENT_REVENUE` - Revenue breakdown by department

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
