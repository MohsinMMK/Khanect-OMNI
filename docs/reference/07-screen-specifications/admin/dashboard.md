# Admin Dashboard Screen Specification

> **Route:** `/dashboard`  
> **Layout:** `UniversalLayout persona="admin"`  
> **RightSidebar:** Yes (Calendar + Timeline)  
> **Last Updated:** 2026-03-16

---

## Overview

The Admin Dashboard is the primary landing page for administrators, providing a comprehensive overview of hospital operations through bento-grid metrics, patient worklist, and contextual sidebar with calendar and timeline.

---

## Architecture

```
DashboardPage
├── Header (title + subtitle)
├── StatsBentoCards (4-card asymmetric grid)
│   ├── DevicesDonutCard (col-span-4)
│   ├── VisitsSummaryCard (col-span-4)
│   ├── ConditionMixCard (col-span-4, row-span-2, tall)
│   └── SessionsCard (col-span-8, wide)
└── DashboardPageClient
    ├── GreetingHeader (personalized welcome)
    ├── DashboardAdminOptions (admin quick actions)
    └── ConnectedMasterDetail (PatientList + VisitDetails)
```

---

## File Map

| Component | File Path |
|-----------|-----------|
| `DashboardPage` | `src/app/(dashboard)/dashboard/page.tsx` |
| `StatsBentoCards` | `src/features/dashboard/components/StatsBentoCards.tsx` |
| `DashboardPageClient` | `src/features/dashboard/components/DashboardPageClient.tsx` |
| `GreetingHeader` | `src/features/dashboard/components/GreetingHeader.tsx` |
| `DashboardAdminOptions` | `src/features/dashboard/components/DashboardAdminOptions.tsx` |
| `PatientList` | `src/features/dashboard/components/PatientList.tsx` |
| `VisitDetails` | `src/features/dashboard/components/VisitDetails.tsx` |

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
<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[290px]">
  {/* Cards */}
</div>
```

| Breakpoint | Columns | Row Height |
|------------|---------|------------|
| Mobile (<768px) | 1 | Auto |
| Tablet (>=768px) | 2 | Auto |
| Desktop (>=1024px) | 12 | 290px |

### Card 1: Devices (Top-Left)

| Property | Value |
|----------|-------|
| Grid span | `lg:col-span-4` |
| Title | "Devices" |
| Subtitle | "Traffic distribution by device type" |
| Badge | "Last Month" |
| Center value | "1735" |
| Center label | "Clicks" |

**Legend Data:**
| Device | Count | Percent | Color Token |
|--------|-------|---------|-------------|
| Monitor | 1341 | 76.1% | `var(--chart-1)` |
| Laptop | 217 | 13.4% | `var(--chart-2)` |
| Mobile | 124 | 6.2% | `var(--chart-4)` |
| Tablet | 53 | 3.4% | `var(--destructive)` |

### Card 2: Visits Summary (Top-Middle)

| Property | Value |
|----------|-------|
| Grid span | `lg:col-span-4` |
| Title | "Visits Summary" |
| Description | "Consultation duration and flow trend." |
| Badge | "Today" |
| Stats | Avg: 24m, Min: 15m, Max: 1h 30m |

### Card 3: Condition Mix (Right, Tall)

| Property | Value |
|----------|-------|
| Grid span | `md:col-span-2 lg:col-span-4 lg:row-span-2` |
| Title | "Condition Mix" |
| Description | "Current census grouped by patient acuity." |
| Badge | "Live" |
| Stats | Stable: 14, Fair: 5, Critical: 1 |

**Progress Bars:**
| Condition | Count | Color |
|-----------|-------|-------|
| Stable | 14 | `bg-muted-foreground` |
| Fair | 5 | `bg-muted-foreground` |
| Critical | 1 | `bg-destructive` |

### Card 4: Sessions (Bottom, Wide)

| Property | Value |
|----------|-------|
| Grid span | `md:col-span-2 lg:col-span-8` |
| Title | "Sessions" |
| Description | "Interaction channel mix and activity intensity." |
| Badge | "This Week" |
| Stats | In Clinic: 3h 45m, Video: 2h 00m, Chat: 0h 24m |

---

## DashboardPageClient Section

### GreetingHeader

| Property | Value |
|----------|-------|
| Title | "Today's admin priorities" |
| Dynamic greeting | Yes (based on time) |

### DashboardAdminOptions

**Admin Quick Actions:**
| Action | Icon | Color Token |
|--------|------|-------------|
| Live Patient Flow | Activity | `text-emerald-500` |
| Resource Utilization Matrix | Users | `text-sky-500` |
| Command Center | Zap | `text-amber-500` |

### Connected Master-Detail

**Container:**
```tsx
<div className="bg-card rounded-3xl border-border p-10">
  <div className="flex h-[485px] gap-0">
    <PatientList />
    <VisitDetails />
  </div>
</div>
```

| Property | Value |
|----------|-------|
| Background | `bg-card` |
| Border | `border-border` |
| Radius | `rounded-3xl` |
| Padding | `p-10` (40px) |
| Inner height | `h-[485px]` |
| Layout | `flex gap-0` |

**PatientList:**
| Property | Value |
|----------|-------|
| Width | Proportional (flex) |
| Scroll | `overflow-y-auto` |
| Visible items | 6 patients |
| Total mock items | 8 patients |

**VisitDetails:**
| Property | Value |
|----------|-------|
| Background | `bg-zinc-700/80 backdrop-blur-xl` |
| Text | Light-on-dark (`text-white`, `text-zinc-200`, `text-zinc-400`) |
| Rounding | Dynamic based on selection |

---

## RightSidebar (Calendar + Timeline)

See full specification: `../components/right-sidebar.md`

**Quick Reference:**
| Section | Component | Width |
|---------|-----------|-------|
| Calendar | shadcn `Calendar` | ~280px |
| Actions | Button row | Full width |
| Timeline | `Timeline` component | Full width |
| Footer | (removed in recent update) | - |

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

### Connected Card Selected State

```tsx
// Selected patient + VisitDetails
bg-zinc-700/80 backdrop-blur-xl

// Text hierarchy
text-white        // Headings
text-zinc-200     // Secondary
text-zinc-400     // Tertiary
```

---

## Reference Date System

The dashboard uses a **fixed reference date** for consistent demo/development:

```typescript
// apps/web/src/features/dashboard/lib/reference-date.ts
const DASHBOARD_REFERENCE_TIMESTAMP = Date.UTC(2026, 2, 9, 12, 0, 0)
export const DASHBOARD_REFERENCE_DATE_LABEL = 'March 9'
```

**Usage:**
- Calendar displays "March 2026"
- Timeline shows "March 9"
- All mock data is deterministic based on this date

---

## Color Tokens

| Token | Usage |
|-------|-------|
| `--chart-1` | Donut segment: Monitor |
| `--chart-2` | Donut segment: Laptop |
| `--chart-4` | Donut segment: Mobile |
| `--destructive` | Donut segment: Tablet, Critical condition |
| `--background` | Page background |
| `--foreground` | Primary text |
| `--muted-foreground` | Secondary text |
| `--card` | Card backgrounds |
| `--border` | Borders |

---

## Responsive Behavior

| Breakpoint | Layout Changes |
|------------|----------------|
| Mobile | Bento cards stack vertically, RightSidebar hidden |
| Tablet | 2-column bento grid |
| Desktop | Full 12-column asymmetric grid, RightSidebar visible |

---

## Related Files

| File | Purpose |
|------|---------|
| `StatsBentoCards.tsx` | Bento grid composition |
| `DevicesDonutCard.tsx` | Donut chart card |
| `BentoMediaCard.tsx` | Media card shell |
| `DonutRing.tsx` | SVG donut renderer |
| `DashboardPageClient.tsx` | Main dashboard client |
| `PatientList.tsx` | Patient master list |
| `VisitDetails.tsx` | Visit detail panel |
| `reference-date.ts` | Fixed reference date |

---

## Modification Checklist

- [ ] Maintain 12-column bento grid on desktop
- [ ] Keep `h-[485px]` for connected master-detail
- [ ] Use reference date system for consistency
- [ ] Verify glass card hover effects
- [ ] Test responsive breakpoints
- [ ] Run `pnpm nx run web:build` to verify
