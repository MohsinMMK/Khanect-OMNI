# Admin Persona Screen Specifications

> **Persona:** Hospital Administrator / Operations Manager  
> **Layout:** `UniversalLayout persona="admin"`  
> **Last Updated:** 2026-03-16

---

## Overview

The Admin persona provides comprehensive hospital management capabilities including staff oversight, patient management, scheduling, billing, analytics, and system configuration. This is the primary administrative interface for hospital operations.

---

## Screen Inventory

| Screen | Route | File | RightSidebar |
|--------|-------|------|--------------|
| **Dashboard** | `/dashboard` | `dashboard/page.tsx` | ✅ Yes (Calendar + Timeline) |
| **Staff Management** | `/staff` | `staff/page.tsx` | ❌ No |
| **Schedule** | `/schedule` | `schedule/page.tsx` | ❌ No |
| **Patients List** | `/patients` | `patients/page.tsx` | ❌ No |
| **Patient Detail** | `/patients/:id` | `patients/[id]/page.tsx` | ❌ No |
| **New Patient** | `/patients/new` | `patients/new/page.tsx` | ❌ No |
| **Statistics & Reports** | `/statistics` | `statistics/page.tsx` | ❌ No |
| **Analytics** | `/analytics` | `analytics/page.tsx` | ❌ No |
| **Education** | `/education` | `education/page.tsx` | ✅ Yes |
| **Articles** | `/articles` | `articles/page.tsx` | ✅ Yes |
| **Chats** | `/chats` | `chats/page.tsx` | ✅ Yes |
| **Billing** | `/billing` | `billing/page.tsx` | ❌ No |
| **Documents** | `/documents` | `documents/page.tsx` | ❌ No |
| **Settings** | `/settings` | `settings/page.tsx` | ❌ No |
| **API Docs** | `/api-docs` | `api-docs/page.tsx` | ❌ No |
| **AI Assistant** | `/ai-assistant` | `ai-assistant/page.tsx` | ❌ No |

---

## Navigation Structure

### Sidebar Groups

```
┌─────────────────────────────┐
│  ◇◇◇ Omni              ⊞   │
├─────────────────────────────┤
│ GENERAL                     │
│  ▪ Dashboard                │
│  ▪ Staff                    │
│  ▪ Schedule                 │
│  ▪ Patients                 │
│  ▪ Statistics & reports     │
│  ▪ Education                │
│  ▪ My articles              │
│─────────────────────────────│
│ TOOLS                       │
│  ▪ Chats & calls            │
│  ▪ Billing                  │
│  ▪ Documents base           │
├─────────────────────────────┤
│ ┌─────────────────────────┐ │
│ │ ⚙ Settings              │ │
│ │ → Sign Out              │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ 👤 My Account         › │ │
│ └─────────────────────────┘ │
└─────────────────────────────┘
```

### Icon Mapping

| Item | Icon (Remix) |
|------|-------------|
| Dashboard | `RiHomeLine` / `RiHomeFill` |
| Staff | `RiTeamLine` / `RiTeamFill` |
| Schedule | `RiCalendarScheduleLine` / `RiCalendarScheduleFill` |
| Patients | `RiGroupLine` / `RiGroupFill` |
| Statistics | `RiBarChartBoxLine` / `RiBarChartBoxFill` |
| Education | `RiGraduationCapLine` / `RiGraduationCapFill` |
| Articles | `RiFileTextLine` / `RiFileTextFill` |
| Chats | `RiChat3Line` / `RiChat3Fill` |
| Billing | `RiBankCardLine` / `RiBankCardFill` |
| Documents | `RiFolderOpenLine` / `RiFolderOpenFill` |

---

## Layout Behavior

### RightSidebar Visibility

The RightSidebar (Calendar + Timeline) is shown on:
- `/dashboard`
- `/education`
- `/articles`
- `/chats`

Hidden on all other routes for more content space.

### Layout Measurements

| Element | Value | Notes |
|---------|-------|-------|
| Sidebar (expanded) | 200px | `w-[200px]` |
| Sidebar (collapsed) | 64px | `w-16` |
| RightSidebar | w-fit (~384px) | Dynamic width |
| Content padding | 16px | `p-4` enforced by UniversalLayout |
| Main content | flex-1 | Fills remaining space |

---

## Shared Components

| Component | Location | Purpose |
|-----------|----------|---------|
| `Sidebar` | `components/shared/layout/Sidebar.tsx` | Left navigation |
| `RightSidebar` | `features/dashboard/components/RightSidebar.tsx` | Calendar + Timeline |
| `TopNavBar` | `components/shared/layout/TopNavBar.tsx` | Top header with search |
| `CommandPalette` | `features/dashboard/components/CommandPalette.tsx` | Global command palette |

---

## Component Library

See individual component specs in `./components/`:

- `bento-grid.md` - Dashboard bento cards (Revenue, Appointments, Census, Bed Occupancy, Staff)
- `clinical-worklist-panel.md` - Connected master-detail patient list (used in provider dashboard)
- `left-sidebar.md` - Navigation sidebar (shared across personas)
- `right-sidebar.md` - Calendar/Timeline sidebar and multi-panel drawer
- `staff-billing-copilot.md` - AI Billing Copilot panel for RightSidebarDrawer
- `schedule-grid.md` - Weekly calendar grid
- `billing-dashboard.md` - Billing interface
- `documents-grid.md` - Document management
- `statistics-dashboard.md` - Analytics and reports

---

## Data Sources

| Screen | Data Source | Real-time |
|--------|-------------|-----------|
| Dashboard | Mock (reference date: March 9, 2026) | No |
| Patients | tRPC + Supabase | Yes |
| Schedule | tRPC + Supabase | Yes |
| Statistics | tRPC + Analytics API | Partial |
| Billing | tRPC + Billing API | Yes |

---

## Modification Checklist

When modifying admin screens:

- [ ] Verify 16px padding standard (`p-4`) maintained
- [ ] Check RightSidebar visibility logic in UniversalLayout
- [ ] Ensure semantic tokens used (no hardcoded colors)
- [ ] Test on mobile viewport (sidebar collapses)
- [ ] Update navigation config in `sidebar-config.ts` if adding routes
- [ ] Run `pnpm nx run web:build` to verify
- [ ] Run `pnpm --filter @khanect/web exec vitest run` for tests

---

## Related Files

| File | Purpose |
|------|---------|
| `src/app/(dashboard)/layout.tsx` | Admin layout wrapper |
| `src/components/shared/layout/UniversalLayout.tsx` | Layout controller |
| `src/components/shared/layout/sidebar-config.ts` | Navigation config |
| `src/components/shared/layout/Sidebar.tsx` | Admin sidebar |
| `src/features/dashboard/` | Dashboard components |
| `src/features/patients/` | Patient management |
| `src/features/schedule/` | Scheduling |
| `src/features/billing/` | Billing management |
| `src/features/statistics/` | Analytics |
| `src/features/documents/` | Document management |
| `src/features/settings/` | Settings interface |
