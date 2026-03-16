# 07 Screen Specifications

> **Last Updated:** 2026-03-16  
> **Project:** Khanect OMNI - Hospital Management Platform

---

## Overview

This directory contains detailed screen specifications organized by persona (user role). Each persona folder contains complete documentation for all screens, components, layouts, and interactions specific to that user type.

---

## Persona Folders

| Persona | Description | Primary Users |
|---------|-------------|---------------|
| [`admin/`](./admin/) | Hospital administrators | Operations managers, executives |
| [`provider/`](./provider/) | Healthcare providers | Doctors, nurses, clinicians |
| [`facilities/`](./facilities/) | Facilities staff | Housekeeping, maintenance |
| [`fulfillment/`](./fulfillment/) | Fulfillment staff | Pharmacy, lab, supply chain |

---

## Quick Reference

### Layout System

All screens use **`UniversalLayout`** with standardized 16px padding:

```tsx
// Admin layout
<UniversalLayout persona="admin">{children}</UniversalLayout>

// Provider layout
<UniversalLayout persona="provider">{children}</UniversalLayout>

// Facilities layout
<UniversalLayout persona="facilities">{children}</UniversalLayout>

// Fulfillment layout
<UniversalLayout persona="fulfillment">{children}</UniversalLayout>
```

### Layout Patterns

```
┌─────────────────────────────────────────────────────────────┐
│ 16px │  LeftSidebar    │     Main Content      │ RightSidebar│
│ pad  │ (200px/64px)    │     (flex-1)          │   (384px)   │  ← Dashboard
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 16px │  LeftSidebar    │          Main Content              │  ← Full-width
│ pad  │ (200px/64px)    │          (flex-1)                  │     (schedule, etc)
└─────────────────────────────────────────────────────────────┘
```

---

## Route to Persona Mapping

| Route Prefix | Persona | Folder |
|--------------|---------|--------|
| `/dashboard`, `/patients`, `/schedule`, `/billing`, `/statistics`, `/settings` | Admin | `admin/` |
| `/provider`, `/provider/patients`, `/provider/schedule` | Provider | `provider/` |
| `/facilities`, `/facilities/schedule`, `/facilities/map` | Facilities | `facilities/` |
| `/fulfillment`, `/queue`, `/inventory` | Fulfillment | `fulfillment/` |

---

## RightSidebar Visibility by Persona

| Persona | RightSidebar Component | Visible On | Hidden On |
|---------|------------------------|------------|-----------|
| **Admin** | `RightSidebar` (Calendar + Timeline) | `/dashboard` | All other routes |
| **Provider** | `ProviderRightSidebar` (Live Schedule + Stats) | `/provider` | `/provider/patients`, `/provider/schedule` |
| **Facilities** | None | - | All routes |
| **Fulfillment** | None | - | All routes |

---

## Component Specifications

Each persona folder contains a `components/` subdirectory with detailed specs for:

- Layout components (sidebars, headers)
- Screen-specific components
- Shared components (used across screens)
- Card components
- Table components
- Chart components

---

## Design System Compliance

All screen specifications follow these standards:

### Spacing
- **Layout padding:** 16px (`p-4`)
- **Component gaps:** Use `gap-*` utilities
- **No hardcoded values:** Use Tailwind tokens

### Colors
- **Semantic tokens:** `bg-card`, `text-foreground`, `border-border`
- **Status colors:** `bg-destructive`, `bg-warning`, `bg-success`
- **Chart colors:** `--chart-1` through `--chart-5`
- **No hardcoded colors:** No hex values or Tailwind color classes

### Typography
- **Headings:** `text-2xl font-semibold` for page titles
- **Body:** `text-sm` or `text-base`
- **Secondary:** `text-muted-foreground`

### Components
- **Cards:** `bg-card rounded-2xl border border-border p-5 shadow-sm`
- **Buttons:** shadcn/ui Button component
- **Icons:** Phosphor icons via `@/components/icons/phosphor`

---

## File Organization

```
07-screen-specifications/
├── README.md                          # This file
├── admin/
│   ├── README.md                      # Admin persona overview
│   ├── dashboard.md                   # Dashboard screen
│   ├── patients.md                    # Patients screens
│   ├── schedule.md                    # Schedule screen
│   ├── billing.md                     # Billing screen
│   ├── statistics.md                  # Statistics screen
│   ├── documents.md                   # Documents screen
│   ├── settings.md                    # Settings screen
│   └── components/
│       ├── left-sidebar.md            # Navigation sidebar
│       ├── right-sidebar.md           # Calendar/Timeline sidebar
│       └── ...
├── provider/
│   ├── README.md                      # Provider persona overview
│   ├── dashboard.md                   # Provider dashboard
│   ├── patients.md                    # My patients
│   └── components/
│       └── ...
├── facilities/
│   ├── README.md                      # Facilities persona overview
│   ├── my-jobs.md                     # Job queue
│   └── components/
│       └── ...
└── fulfillment/
    ├── README.md                      # Fulfillment persona overview
    ├── fulfillment-board.md           # Kanban board
    └── components/
        └── ...
```

---

## Modification Guidelines

When updating screen specifications:

1. **Update the spec document first** - Document changes before implementing
2. **Keep persona separation** - Don't mix admin/provider/facilities/fulfillment specs
3. **Verify design system compliance** - Check tokens, spacing, colors
4. **Update navigation** - If adding/removing screens, update README navigation
5. **Run verification** - `pnpm nx run web:build` after changes

---

## Cross-Persona Shared Components

These components are used across multiple personas:

| Component | Location | Used By |
|-----------|----------|---------|
| `SharedSidebar` | `components/shared/layout/SharedSidebar.tsx` | All personas |
| `TopNavBar` | `components/shared/layout/TopNavBar.tsx` | All personas |
| `UniversalLayout` | `components/shared/layout/UniversalLayout.tsx` | All personas |
| `CommandPalette` | `features/dashboard/components/CommandPalette.tsx` | All personas |

---

## Navigation Configuration

Sidebar navigation is configured in:

**File:** `src/components/shared/layout/sidebar-config.ts`

```typescript
export const adminSidebarConfig: SharedSidebarConfig = { /* ... */ };
export const providerSidebarConfig: SharedSidebarConfig = { /* ... */ };
export const facilitiesSidebarConfig: SharedSidebarConfig = { /* ... */ };
export const fulfillmentSidebarConfig: SharedSidebarConfig = { /* ... */ };
```

---

## Related Documentation

| Document | Purpose |
|----------|---------|
| `../02-spacing-and-layout/README.md` | Layout system details |
| `../04-components-and-patterns/README.md` | Component patterns |
| `../../../CLAUDE.md` | Architecture overview |
| `../../../AGENTS.md` | Development guidelines |

---

## Last Major Update

**2026-03-16:** Restructured screen specifications into persona-based folders with comprehensive component details for:
- Admin persona (16 screens/components)
- Provider persona (6 screens/components)
- Facilities persona (7 screens/components)
- Fulfillment persona (6 screens/components)
