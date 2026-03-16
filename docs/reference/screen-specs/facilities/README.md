# Facilities Persona Screen Specifications

> **Persona:** Facilities Management / Housekeeping / Maintenance  
> **Layout:** `UniversalLayout persona="facilities"`  
> **Last Updated:** 2026-03-16

---

## Overview

The Facilities persona is designed for facilities management staff to handle maintenance requests, cleaning schedules, equipment management, and location tracking throughout the hospital.

---

## Screen Inventory

| Screen | Route | File | RightSidebar |
|--------|-------|------|--------------|
| **My Jobs** | `/facilities` | `facilities/page.tsx` | ❌ No |
| **Schedule** | `/facilities/schedule` | `facilities/schedule/page.tsx` | ❌ No |
| **Location Map** | `/facilities/map` | `facilities/map/page.tsx` | ❌ No |
| **History** | `/facilities/history` | `facilities/history/page.tsx` | ❌ No |
| **Alerts** | `/facilities/alerts` | `facilities/alerts/page.tsx` | ❌ No |
| **Settings** | `/facilities/settings` | `facilities/settings/page.tsx` | ❌ No |

---

## Navigation Structure

### Sidebar Groups

```
┌─────────────────────────────┐
│  ◇◇◇ Omni              ⊞   │
├─────────────────────────────┤
│ GENERAL                     │
│  ▪ My Jobs                  │
│  ▪ Schedule                 │
│  ▪ Location Map             │
│  ▪ History                  │
│  ▪ Alerts                   │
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
| My Jobs | `RiHomeLine` / `RiHomeFill` |
| Schedule | `RiCalendarScheduleLine` / `RiCalendarScheduleFill` |
| Location Map | `RiFolderOpenLine` / `RiFolderOpenFill` |
| History | `RiBarChartBoxLine` / `RiBarChartBoxFill` |
| Alerts | `RiChat3Line` / `RiChat3Fill` |

---

## Key Features

| Feature | Description |
|---------|-------------|
| Job Queue | Prioritized list of maintenance/cleaning tasks |
| Photo Proof | Upload before/after photos |
| Priority Alerts | Urgent hazard notifications |
| Location Map | Interactive hospital floor plan |
| Shift Schedule | Personal work schedule |
| Job History | Completed tasks with audit trail |

---

## Component Library

See individual component specs in `./components/`:

- `job-stream.md` - Job queue with actions
- `job-card.md` - Individual job card
- `priority-alert.md` - Urgent alert banner
- `photo-proof-upload.md` - Photo capture/attach

---

## Shared Components

| Component | Location | Purpose |
|-----------|----------|---------|
| `FacilitiesSidebar` | `components/shared/layout/FacilitiesSidebar.tsx` | Left navigation |
| `TopNavBar` | `components/shared/layout/TopNavBar.tsx` | Top header |

---

## Modification Checklist

- [ ] Verify 16px padding standard maintained
- [ ] Ensure job status transitions work
- [ ] Test photo upload flow
- [ ] Verify priority alert animations
- [ ] Run `pnpm nx run web:build` to verify

---

## Related Files

| File | Purpose |
|------|---------|
| `src/app/(facilities)/layout.tsx` | Facilities layout |
| `src/features/facilities/components/JobStream.tsx` | Job queue |
| `src/features/facilities/components/JobCard.tsx` | Job card |
| `src/features/facilities/components/PriorityAlert.tsx` | Alert banner |
| `src/features/facilities/components/PhotoProofUpload.tsx` | Photo upload |

---

## Screen Specifications

- `my-jobs.md` - Job queue dashboard
- `schedule.md` - Work schedule
- `location-map.md` - Interactive floor plan
- `history.md` - Completed jobs history
- `alerts.md` - Priority alerts
