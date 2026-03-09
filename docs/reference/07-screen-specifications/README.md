# 07 Screen Specifications

Use these files when the task is tied to a specific screen, panel, or locked component layout.

## Specifications

| File | Use it for |
| --- | --- |
| `left-sidebar.md` | Navigation shell, collapsed (64px) and expanded (200px) measurements, grouped actions |
| `right-sidebar.md` | Calendar and timeline sidebar (384px), glass cards |
| `connected-master-detail.md` | Patient list and detail composition, concave corners |
| `patient-detail-page.md` | Patient detail screen structure, sidebar cards, clinical widgets |
| `schedule-page.md` | Calendar grid, event cards, current time indicator |
| `settings-page.md` | Settings tabs, form treatment, appearance controls, runtime themes |
| `documents-page.md` | Document listing and card structure |
| `statistics-page.md` | KPI cards, charts, analytics layout |
| `bento-grid.md` | Bento card rhythm, donut charts, dashboard density |

## Read By Area

### Navigation and Shell
- `left-sidebar.md` - Main navigation
- `right-sidebar.md` - Dashboard sidebar

### Patient and Clinical Views
- `connected-master-detail.md` - Dashboard patient list
- `patient-detail-page.md` - Full patient details
- `schedule-page.md` - Calendar and appointments

### Operational and Admin Views
- `settings-page.md` - App settings
- `documents-page.md` - Document management
- `statistics-page.md` - Analytics and reports
- `bento-grid.md` - Dashboard bento grid

## Route to Spec Mapping

| Route | Primary Spec | Notes |
| --- | --- | --- |
| `/dashboard` | `bento-grid.md`, `connected-master-detail.md` | Bento cards + patient list |
| `/patients` | `patient-detail-page.md` | Patient list and details |
| `/patients/:id` | `patient-detail-page.md` | Individual patient view |
| `/schedule` | `schedule-page.md` | RightSidebar hidden |
| `/settings` | `settings-page.md` | RightSidebar hidden |
| `/documents` | `documents-page.md` | RightSidebar hidden |
| `/analytics` | `statistics-page.md` | Uses AnalyticsLayout |

## Layout System

All layouts use the **UniversalLayout** component with standardized 16px padding.

### UniversalLayout Usage

```tsx
// Admin layout (dashboard, analytics, etc.)
<UniversalLayout persona="admin">{children}</UniversalLayout>

// Provider layout
<UniversalLayout persona="provider">{children}</UniversalLayout>

// Facilities layout
<UniversalLayout persona="facilities">{children}</UniversalLayout>

// Fulfillment layout
<UniversalLayout persona="fulfillment">{children}</UniversalLayout>
```

### Layout Patterns

#### Dashboard Layout (with RightSidebar)

```
┌─────────────────────────────────────────────────────────────┐
│ 16px │  LeftSidebar    │     Main Content      │ RightSidebar│
│ pad  │ (200px/64px)    │     (flex-1)          │   (384px)   │
│ ding │                 │                       │             │
└─────────────────────────────────────────────────────────────┘
```

**Note:** All layouts include 16px (`p-4`) padding around content via UniversalLayout.

#### Full-Width Layout (RightSidebar hidden)

```
┌─────────────────────────────────────────────────────────────┐
│ 16px │  LeftSidebar    │          Main Content              │
│ pad  │ (200px/64px)    │          (flex-1)                  │
│ ding │                 │                                    │
└─────────────────────────────────────────────────────────────┘
```

#### Patient Detail Layout

```
┌─────────────────────────────────────────────────────────────┐
│ 16px │  LeftSidebar    │  Sidebar (320px)  │   Main Content │
│ pad  │ (200px/64px)    │  [sticky]         │   (flex-1)     │
│ ding │                 │                   │                │
└─────────────────────────────────────────────────────────────┘
```

## Rule

If a screen spec defines a measurement, layout behavior, or component arrangement, treat it as the source of truth over generic examples.

## Modification Guidelines

When modifying screen specs:

1. Update the spec document first
2. Implement changes to code
3. Verify against the checklist in the spec
4. Run `pnpm nx run web:build` to verify

## Adding New Screen Specs

For new screens, create a new `.md` file following this template:

```markdown
# [Screen Name] Specification
Last Updated: YYYY-MM-DD

> **Files:**
> - `src/features/[feature]/components/[Component].tsx`
> - **Route:** `/route-path`

## Overview
Brief description of the screen.

## Architecture
Component hierarchy.

## Layout Spec
Measurements and structure.

## Styling Rules
Tokens and patterns used.

## Key Modifications History
1. Change description

## Modification Checklist
- [ ] Item 1
- [ ] Item 2
```
