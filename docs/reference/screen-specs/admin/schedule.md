# Admin Schedule Screen Specification

> **Route:** `/schedule`  
> **Layout:** `UniversalLayout persona="admin"`  
> **RightSidebar:** No (full-width calendar)  
> **Last Updated:** 2026-03-16

---

## Overview

Weekly calendar view for hospital-wide scheduling. Displays appointments across all departments with time-grid layout, color-coded events, and real-time current time indicator.

---

## Architecture

```
SchedulePageContent
├── ScheduleHeader
│   ├── Month/Year display
│   ├── Date navigation (prev/next)
│   ├── View toggle (Week/Day)
│   └── Add appointment button
├── WeekColumnHeaders (7 days)
└── Scrollable Grid Container
    ├── Time Labels (left column, hourly)
    └── WeekGrid (7-column grid)
        ├── Grid Lines (hourly)
        ├── CurrentTimeIndicator (red line)
        └── ScheduleEventCard × N
```

---

## File Map

| Component | File Path |
|-----------|-----------|
| `SchedulePageContent` | `src/features/schedule/pages/SchedulePageContent.tsx` |
| `ScheduleHeader` | `src/features/schedule/components/ScheduleHeader.tsx` |
| `WeekColumnHeaders` | `src/features/schedule/components/WeekColumnHeaders.tsx` |
| `WeekGrid` | `src/features/schedule/components/WeekGrid.tsx` |
| `ScheduleEventCard` | `src/features/schedule/components/ScheduleEventCard.tsx` |
| `CurrentTimeIndicator` | `src/features/schedule/components/CurrentTimeIndicator.tsx` |
| `scheduleTypes` | `src/features/schedule/components/scheduleTypes.ts` |
| `mockScheduleData` | `src/features/schedule/components/mockScheduleData.ts` |

---

## Layout Specifications

### Grid Constants

```typescript
const HOUR_HEIGHT = 64;  // 4rem per hour
const START_HOUR = 6;    // 6 AM
const END_HOUR = 20;     // 8 PM
const DAYS_IN_WEEK = 7;
```

| Property | Value |
|----------|-------|
| Hour row height | 64px (`h-16`) |
| Visible hours | 14 (6 AM - 8 PM) |
| Total grid height | 896px (14 × 64px) |
| Days | 7 columns |
| Column gap | `gap-px` |

### ScheduleHeader

| Element | Styling |
|---------|---------|
| Month/Year | `text-foreground font-semibold` |
| Nav buttons | `ghost` variant, `ChevronLeft`/`ChevronRight` |
| View toggle | `text-muted-foreground` inactive, `text-foreground` active |
| Add button | `bg-foreground text-background rounded-full` |

### WeekColumnHeaders

| Element | Styling |
|---------|---------|
| Container | `grid grid-cols-7 gap-px` |
| Day name | `text-xs text-muted-foreground uppercase` |
| Day number | `text-sm text-foreground font-medium` |
| Today highlight | `bg-accent-pink rounded-full text-foreground` |
| Background | `bg-card` |

---

## Event Cards

### Color Variants

Events use muted semantic accent backgrounds:

| Variant | Card Background | Icon Background |
|---------|-----------------|-----------------|
| Pink | `bg-accent-pink/30` | `bg-accent-pink/60` |
| Yellow | `bg-accent-yellow/30` | `bg-accent-yellow/60` |
| Sage | `bg-accent-sage/30` | `bg-accent-sage/60` |
| Sky | `bg-accent-sky/30` | `bg-accent-sky/60` |

> **Note:** Schedule events intentionally retain accent color tints at 30% opacity for visual differentiation. This is a design choice for the calendar context.

### ScheduleEventCard Shell

```tsx
<div className={cn(
  "absolute inset-x-0.5 rounded-lg p-2 overflow-hidden",
  "transition-all duration-200 hover:shadow-md cursor-pointer",
  colorVariants[event.color]
)}>
```

| Property | Value |
|----------|-------|
| Position | `absolute inset-x-0.5` |
| Radius | `rounded-lg` (8px) |
| Padding | `p-2` |
| Hover | `hover:shadow-md` |

---

## CurrentTimeIndicator

```tsx
<div className="absolute left-0 right-0 z-10 flex items-center">
  <div className="h-2.5 w-2.5 rounded-full bg-destructive" />
  <div className="h-px flex-1 bg-destructive" />
</div>
```

| Property | Value |
|----------|-------|
| Position | Calculated from current time |
| Color | `bg-destructive` |
| Z-index | `z-10` |
| Updates | Real-time |

---

## Event Positioning Logic

```typescript
const top = (eventStartHour - START_HOUR) * HOUR_HEIGHT;
const height = durationHours * HOUR_HEIGHT;
```

---

## Styling Rules

### Grid Background

| Element | Token |
|---------|-------|
| Grid background | `bg-background` |
| Grid lines | `border-border` |
| Time labels | `text-xs text-muted-foreground` |
| Card surfaces | `bg-card` for headers |

### Scroll Behavior

```tsx
// Page level - no scroll (handled by layout)
// Schedule grid - scrollable vertically
className="overflow-y-auto"
```

---

## Data Types

```typescript
interface ScheduleEvent {
  id: string;
  title: string;
  startTime: string;  // "HH:MM"
  endTime: string;    // "HH:MM"
  day: number;        // 0-6 (Sun-Sat)
  color: 'pink' | 'yellow' | 'sage' | 'sky';
  type: 'appointment' | 'surgery' | 'meeting' | 'other';
  patientName?: string;
  providerName?: string;
  location?: string;
}
```

---

## Responsive Behavior

| Breakpoint | Behavior |
|------------|----------|
| Desktop | Full 7-day view |
| Tablet | 7-day view, smaller fonts |
| Mobile | Day view or horizontal scroll |

---

## Related Files

| File | Purpose |
|------|---------|
| `SchedulePageContent.tsx` | Page composition |
| `ScheduleHeader.tsx` | Header with controls |
| `WeekGrid.tsx` | Time grid |
| `ScheduleEventCard.tsx` | Event card |
| `CurrentTimeIndicator.tsx` | "Now" line |
| `scheduleTypes.ts` | TypeScript types |
| `mockScheduleData.ts` | Mock events |

---

## Modification Checklist

- [ ] Maintain HOUR_HEIGHT constant (64px)
- [ ] Keep START_HOUR/END_HOUR range
- [ ] Verify CurrentTimeIndicator updates
- [ ] Test event positioning math
- [ ] Ensure accent colors at 30% opacity
- [ ] Run `pnpm nx run web:build` to verify
