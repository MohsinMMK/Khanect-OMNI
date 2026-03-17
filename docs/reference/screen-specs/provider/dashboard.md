# Provider Dashboard Screen Specification

> **Route:** `/provider`  
> **Layout:** `UniversalLayout persona="provider"`  
> **RightSidebar:** Slim sidebar with calendar icon → Floating drawer (Calendar + Schedule + Quick Stats)  
> **Last Updated:** 2026-03-16

---

## Overview

Clinical-focused dashboard for healthcare providers showing the day's patient worklist, pending tasks, smart alerts, and live schedule with quick statistics.

---

## Architecture

```
ProviderDashboard
├── Header (greeting + shift info)
│   ├── Dynamic greeting (Good morning/afternoon/evening)
│   ├── Provider name from profile
│   ├── Current date
│   └── Shift time (8:00 AM - 4:00 PM)
└── Main Content Grid (lg:grid-cols-3)
    ├── Left Column (lg:col-span-2)
    │   ├── ClinicalWorklistPanel
    │   │   └── PatientCardStack
    └── Right Column
        ├── TaskStream
        └── SmartAlerts
```

---

## File Map

| Component | File Path |
|-----------|-----------|
| `ProviderDashboard` | `src/app/(provider)/provider/page.tsx` |
| `ClinicalWorklistPanel` | `src/features/dashboard/components/ClinicalWorklistPanel.tsx` |
| `TaskStream` | `src/features/provider/components/TaskStream.tsx` |
| `SmartAlerts` | `src/features/provider/components/SmartAlerts.tsx` |
| `RightSidebarDrawer` | `src/components/shared/layout/RightSidebarDrawer.tsx` |
| `ProviderCalendarSidebar` | `src/components/shared/layout/ProviderCalendarSidebar.tsx` |
| `CalendarSidebar` | `src/components/shared/layout/CalendarSidebar.tsx` |

---

## Layout Specifications

### Page Header

```tsx
<div className="flex items-center justify-between">
  <div>
    <h1 className="text-2xl font-semibold text-foreground">
      {getGreeting()}, {profile?.full_name?.split(' ')[0] || 'Doctor'}
    </h1>
    <p className="text-sm text-muted-foreground mt-1">
      Clinical worklist, pending tasks, and smart alerts for your shift.
    </p>
  </div>
  <div className="text-right hidden sm:block">
    <p className="text-sm font-medium">
      {new Date().toLocaleDateString('en-IN', { 
        weekday: 'long', day: 'numeric', month: 'long' 
      })}
    </p>
    <p className="text-xs text-muted-foreground">Shift: 8:00 AM - 4:00 PM</p>
  </div>
</div>
```

| Property | Value |
|----------|-------|
| Title size | `text-2xl font-semibold` |
| Greeting | Dynamic (morning/afternoon/evening) |
| Date format | Indian locale (en-IN) |
| Shift display | Hardcoded for demo |

### Main Grid

```tsx
<div className="grid lg:grid-cols-3 gap-6">
  {/* Patient Worklist - 2 columns */}
  <div className="lg:col-span-2">
    <div className="mb-4">
      <h2 className="text-lg font-semibold">Clinical worklist</h2>
      <p className="text-xs text-muted-foreground">
        Review today's patients and open visit details.
      </p>
    </div>
    <ClinicalWorklistPanel patientProfileBasePath="/provider/patients" />
  </div>
  
  {/* Tasks & Alerts - 1 column */}
  <div className="flex flex-col gap-6">
    <TaskStream tasks={mockTasks} />
    <SmartAlerts alerts={mockAlerts} />
  </div>
</div>
```

| Element | Grid Position | Gap |
|---------|---------------|-----|
| Worklist | `lg:col-span-2` | - |
| Tasks + Alerts | Auto (1 col) | `gap-6` |

---

## ClinicalWorklistPanel

**Shared component from:** `src/features/dashboard/components/ClinicalWorklistPanel.tsx`

Shows stack of patient cards for the provider's assigned patients.

### PatientCard

| Element | Description |
|---------|-------------|
| Avatar | Patient photo or initials |
| Name | Patient full name |
| Age/Gender | Demographics |
| Condition | Primary condition snippet |
| Visit type | Badge (In-person, Telehealth) |
| Time | Scheduled time |
| Priority indicator | Left border color |

**Priority Colors:**
| Priority | Border Color |
|----------|--------------|
| Critical | `border-l-destructive` |
| High | `border-l-accent` |
| Normal | `border-l-border` |

---

## TaskStream Component

**File:** `src/features/provider/components/TaskStream.tsx`

### TaskItem Interface

```typescript
interface TaskItem {
  id: string;
  type: 'medication' | 'vitals' | 'documentation' | 'other';
  title: string;
  patientName: string;
  priority: 'critical' | 'high' | 'normal';
  dueTime?: string;
  completed?: boolean;
}
```

### Task Type Icons

| Type | Icon | Icon Background |
|------|------|-----------------|
| medication | `Pill` | `bg-accent/20` |
| vitals | `Heart` | `bg-destructive/20` |
| documentation | `FileText` | `bg-chart-2/20` |
| other | `FileText` | `bg-muted` |

### Priority Styles

```typescript
const priorityStyles = {
  critical: {
    bg: 'bg-destructive/10',
    border: 'border-l-destructive',
    badge: 'bg-destructive/20 text-destructive',
  },
  high: {
    bg: 'bg-secondary/70',
    border: 'border-l-accent',
    badge: 'bg-accent/20 text-accent',
  },
  normal: {
    bg: 'bg-card',
    border: 'border-l-border',
    badge: 'bg-muted text-muted-foreground',
  },
};
```

### Card Animation

```tsx
<motion.div
  initial={{ opacity: 0, x: -20 }}
  animate={{ opacity: 1, x: 0 }}
  exit={{ opacity: 0, x: 20 }}
  transition={{ delay: index * 0.05 }}
  className={cn(
    'flex items-center gap-3 p-3 rounded-lg border-l-4 transition-all',
    'hover:scale-[1.01] hover:shadow-sm cursor-pointer',
    styles.bg,
    styles.border
  )}
>
```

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
| Icon | Calendar icon (📅) |

**Behavior:** Click calendar icon → opens floating drawer

### Floating Drawer (Provider)

**File:** `src/components/shared/layout/ProviderCalendarSidebar.tsx`

| Property | Value |
|----------|-------|
| Position | Fixed, slides from right |
| Width | `w-[480px]` |
| Spacing | 16px from top/bottom/right, 8px from slim sidebar |
| Border radius | `rounded-xl` |
| Shadow | `shadow-2xl` |
| Animation | `slide-in-from-right duration-200` |

**Components:**
- `Calendar` - shadcn calendar with week numbers
- **Action buttons:**
  - "New Appointment" (primary, full width)
  - Calendar view (outline icon)
- **Today's Schedule** - Live appointments list
- **Quick Stats** - 3-column grid:
  - Completed (with UserCheck icon)
  - Pending (with Clock icon)
  - Alerts (with AlertCircle icon)

**Date Behavior:**
- Default: Current date (`new Date()`)
- Dynamic title: "Today's Schedule" or "Schedule"
- Live data from `fetchProviderSidebarData()`

**Layout:**
```
┌─────────────────────────────┬─────╭──────────────────╮
│                             │  📅 │  Calendar        │
│  Clinical Worklist          │     │  + New Appt btn  │
│  (main content)             │     │  + View btn      │
│                             │     │  ─────────────── │
│                             │     │  Today's Schedule│
│                             │     │  ─────────────── │
│                             │     │  Quick Stats     │
│                             │     │  [Done][Wait][!] │
└─────────────────────────────┴─────╰──────────────────╯
            ↑                      ↑      ↑
      Content area            Slim   Floating Drawer
                              Sidebar (16px margin)
```

---

## SmartAlerts Component

**File:** `src/features/provider/components/SmartAlerts.tsx`

### AlertItem Interface

```typescript
interface AlertItem {
  id: string;
  type: 'critical' | 'lab' | 'medication' | 'general';
  title: string;
  message: string;
  patientName?: string;
  timestamp: string;
  acknowledged?: boolean;
}
```

### Alert Type Config

```typescript
const alertTypeConfig = {
  critical: {
    icon: AlertTriangle,
    bg: 'bg-destructive/10',
    iconBg: 'bg-destructive/20',
    iconColor: 'text-destructive',
    border: 'border-l-destructive',
  },
  lab: {
    icon: TestTube,
    bg: 'bg-muted',
    iconBg: 'bg-secondary',
    iconColor: 'text-secondary-foreground',
    border: 'border-l-accent',
  },
  medication: {
    icon: Pill,
    bg: 'bg-secondary/70',
    iconBg: 'bg-secondary',
    iconColor: 'text-secondary-foreground',
    border: 'border-l-accent',
  },
  general: {
    icon: BellRing,
    bg: 'bg-muted',
    iconBg: 'bg-secondary',
    iconColor: 'text-muted-foreground',
    border: 'border-l-border',
  },
};
```

### Critical Alert Animation

```tsx
className={cn(
  'relative flex gap-3 p-3 rounded-lg border-l-4 transition-all',
  config.bg,
  config.border,
  alert.type === 'critical' && 'animate-pulse'
)}
```

---

## ProviderRightSidebar

**File:** `src/features/provider/components/ProviderRightSidebar.tsx`

### Key Differences from Admin RightSidebar

| Feature | Admin | Provider |
|---------|-------|----------|
| Calendar date | Reference date (Mar 9) | Real-time `new Date()` |
| Stats | None | Completed, Pending, Alerts |
| Schedule | Hardcoded | Dynamic from API |
| Data source | Mock | `fetchProviderSidebarData` |

### Stats Structure

```typescript
interface ProviderSidebarStats {
  seenToday: number;
  pending: number;
  alerts: number;
}
```

### Quick Stats Display

```tsx
<div className="grid grid-cols-3 gap-2">
  {quickStats.map((stat) => (
    <div
      key={stat.label}
      className="p-3 rounded-lg bg-muted/50 text-center cursor-pointer hover:bg-muted transition-colors"
    >
      <stat.icon className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
      <p className="text-lg font-semibold">{stat.value}</p>
      <p className="text-[10px] text-muted-foreground">{stat.label}</p>
    </div>
  ))}
</div>
```

| Stat | Icon | Description |
|------|------|-------------|
| Completed | `UserCheck` | Patients seen today |
| Pending | `Clock` | Remaining appointments |
| Alerts | `AlertCircle` | Active alerts count |

---

## Mock Data

### Tasks

| ID | Type | Title | Patient | Priority | Due |
|----|------|-------|---------|----------|-----|
| t1 | medication | Administer Insulin (10 units) | Patient B | high | 10:30 AM |
| t2 | vitals | Record vitals - Q4H monitoring | Patient A | critical | 11:00 AM |
| t3 | documentation | Complete discharge summary | Patient C | normal | 2:00 PM |
| t4 | medication | Start IV Antibiotics - 2nd dose | Patient A | high | 12:00 PM |
| t5 | vitals | Check SpO2 levels | Patient B | critical | 10:45 AM |

### Alerts

| ID | Type | Title | Patient | Time |
|----|------|-------|---------|------|
| a1 | critical | Low SpO2 Alert | Patient A | 5m ago |
| a2 | lab | Lab Results Ready | Patient B | 25m ago |
| a3 | medication | Medication Due | Patient A | 2m ago |

---

## Loading States

### Profile Loading

```tsx
if (isLoading) {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="text-muted-foreground">Loading...</div>
    </div>
  );
}
```

### RightSidebar Loading

- Skeleton placeholders for calendar
- Skeleton for schedule list
- Skeleton for stats grid

---

## Color Tokens

| Token | Usage |
|-------|-------|
| `bg-card` | Card backgrounds |
| `bg-destructive/10` | Critical alerts/tasks background |
| `bg-secondary/70` | High priority background |
| `border-l-destructive` | Critical left border |
| `border-l-accent` | High priority left border |
| `text-destructive` | Critical text/badges |
| `text-accent` | High priority text/badges |

---

## Responsive Behavior

| Breakpoint | Layout |
|------------|--------|
| Desktop (>=1024px) | 3-column grid (2:1 ratio) |
| Tablet (<1024px) | Stacked layout |
| Mobile (<768px) | Single column, full-width cards |

---

## Related Files

| File | Purpose |
|------|---------|
| `provider/page.tsx` | Provider dashboard page |
| `TaskStream.tsx` | Task list component |
| `SmartAlerts.tsx` | Alerts component |
| `ProviderRightSidebar.tsx` | Live schedule sidebar |
| `ClinicalWorklistPanel.tsx` | Patient worklist |
| `scheduleData.ts` | Schedule API |

---

## Modification Checklist

- [ ] Use live data from `useTenant()` hook
- [ ] Maintain 3-column grid on desktop
- [ ] Handle loading states properly
- [ ] Verify real-time date (not reference date)
- [ ] Test alert animations (pulse for critical)
- [ ] Run `pnpm nx run web:build` to verify
