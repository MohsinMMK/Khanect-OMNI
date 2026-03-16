# Provider Persona Screen Specifications

> **Persona:** Healthcare Provider / Doctor / Nurse  
> **Layout:** `UniversalLayout persona="provider"`  
> **Last Updated:** 2026-03-16

---

## Overview

The Provider persona is designed for clinical staff (doctors, nurses) to manage their daily workflow including patient care tasks, clinical alerts, appointment schedules, and patient records.

---

## Screen Inventory

| Screen | Route | File | RightSidebar |
|--------|-------|------|--------------|
| **Provider Dashboard** | `/provider` | `provider/page.tsx` | ✅ Yes (Live Schedule + Stats) |
| **My Patients** | `/provider/patients` | `provider/patients/page.tsx` | ❌ No |
| **Patient Detail** | `/provider/patients/:id` | `provider/patients/[id]/page.tsx` | ❌ No |
| **My Schedule** | `/provider/schedule` | `provider/schedule/page.tsx` | ❌ No |
| **Settings** | `/provider/settings` | `provider/settings/page.tsx` | ❌ No |

---

## Navigation Structure

### Sidebar Groups

```
┌─────────────────────────────┐
│  ◇◇◇ Omni              ⊞   │
├─────────────────────────────┤
│ GENERAL                     │
│  ▪ Home                     │
│  ▪ My Patients              │
│  ▪ Schedule                 │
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
| Home | `RiHomeLine` / `RiHomeFill` |
| My Patients | `RiGroupLine` / `RiGroupFill` |
| Schedule | `RiCalendarScheduleLine` / `RiCalendarScheduleFill` |

---

## Layout Behavior

### RightSidebar Visibility

The ProviderRightSidebar (Live Schedule + Stats) is shown on:
- `/provider` (home)

Hidden on:
- `/provider/patients`
- `/provider/patients/:id`
- `/provider/schedule`

### Layout Measurements

| Element | Value | Notes |
|---------|-------|-------|
| Sidebar (expanded) | 200px | `w-[200px]` |
| Sidebar (collapsed) | 64px | `w-16` |
| RightSidebar | w-fit (~320px) | Dynamic width |
| Content padding | 16px | `p-4` enforced by UniversalLayout |

---

## Key Differences from Admin

| Feature | Admin | Provider |
|---------|-------|----------|
| Dashboard | Bento grid + Patient list | Clinical worklist + Tasks |
| RightSidebar | Static calendar/timeline | Live schedule + Stats |
| Patients | All patients | Assigned patients only |
| Schedule | Hospital-wide | Personal schedule only |
| Data | Mock/reference date | Real-time API |
| Focus | Operations | Clinical care |

---

## Shared Components

| Component | Location | Purpose |
|-----------|----------|---------|
| `ProviderSidebar` | `components/shared/layout/ProviderSidebar.tsx` | Left navigation |
| `ProviderRightSidebar` | `features/provider/components/ProviderRightSidebar.tsx` | Live schedule + Stats |
| `TopNavBar` | `components/shared/layout/TopNavBar.tsx` | Top header |

---

## Component Library

See individual component specs in `./components/`:

- `clinical-worklist.md` - Patient worklist panel
- `task-stream.md` - Pending tasks list
- `smart-alerts.md` - Clinical alerts
- `provider-right-sidebar.md` - Live schedule sidebar
- `patient-card.md` - Patient card for provider view

---

## Data Sources

| Screen | Data Source | Real-time |
|--------|-------------|-----------|
| Provider Dashboard | `fetchProviderSidebarData` | Yes |
| Task Stream | Mock (to be wired) | No |
| Smart Alerts | Mock (to be wired) | No |
| My Patients | tRPC + Supabase | Yes |
| My Schedule | tRPC + Supabase | Yes |

---

## Modification Checklist

When modifying provider screens:

- [ ] Verify 16px padding standard (`p-4`) maintained
- [ ] Check RightSidebar visibility logic
- [ ] Ensure live data integration
- [ ] Test loading states
- [ ] Update navigation config if adding routes
- [ ] Run `pnpm nx run web:build` to verify
- [ ] Run `pnpm --filter @khanect/web exec vitest run` for tests

---

## Related Files

| File | Purpose |
|------|---------|
| `src/app/(provider)/layout.tsx` | Provider layout wrapper |
| `src/app/(provider)/provider/page.tsx` | Provider dashboard |
| `src/components/shared/layout/ProviderSidebar.tsx` | Provider sidebar |
| `src/features/provider/components/` | Provider-specific components |
| `src/features/schedule/lib/scheduleData.ts` | Schedule API |
| `src/features/dashboard/components/ClinicalWorklistPanel.tsx` | Shared worklist |

---

## Screen Specifications

- `dashboard.md` - Provider dashboard
- `patients.md` - My patients list
- `patient-detail.md` - Patient detail view
- `schedule.md` - Personal schedule
- `settings.md` - Provider settings
