# Admin Schedule Screen Specification

> **Route:** `/schedule`  
> **Layout:** `UniversalLayout persona="admin"`  
> **RightSidebar:** No (full-width calendar)  
> **Last Updated:** 2026-03-23

---

## Overview

Hospital-wide schedule workspace with `today`, `week`, and `month` views. Displays appointments across departments with semantic status colors, a real-time current-time indicator, and dialogs for creating or editing appointments.

---

## Architecture

```
SchedulePageContent
├── ScheduleHeader
│   ├── Personalized heading
│   ├── Refresh action
│   ├── Edit selected event action
│   └── Add event action
├── Active timeline view
│   ├── DayTimelineView
│   ├── WeekTimelineView
│   └── MonthTimelineView
├── Date picker dialog
├── Event actions dialog
└── Create / edit appointment dialog
```

---

## File Map

| Component | File Path |
|-----------|-----------|
| `SchedulePageContent` | `src/features/schedule/pages/SchedulePageContent.tsx` |
| `ScheduleHeader` | `src/features/schedule/components/ScheduleHeader.tsx` |
| `WeekTimelineView` | `src/features/schedule/components/WeekTimelineView.tsx` |
| `DayTimelineView` | `src/features/schedule/components/DayTimelineView.tsx` |
| `MonthTimelineView` | `src/features/schedule/components/MonthTimelineView.tsx` |
| `CurrentTimeIndicator` | `src/features/schedule/components/CurrentTimeIndicator.tsx` |
| `scheduleTypes` | `src/features/schedule/components/scheduleTypes.ts` |
| `mockScheduleData` | `src/features/schedule/components/mockScheduleData.ts` |

---

## Layout Specifications

### Grid Constants

```typescript
const TIME_SLOTS = 48;   // 30-minute increments across 24h
const SLOT_HEIGHT = 72;  // week view row height
const DAYS_IN_WEEK = 7;
```

| Property | Value |
|----------|-------|
| Time slot height | 72px |
| Visible hours | Full 24h scrollable grid |
| Total grid height | `48 × 72px = 3456px` |
| Days | 7 columns |
| Left gutter | `w-24` |
| Grid shell | `rounded-xl border bg-card` |

### ScheduleHeader

| Element | Styling |
|---------|---------|
| Title | `text-2xl font-semibold text-foreground` |
| Refresh / edit actions | `variant="outline" size="icon"`, `h-9 w-9 rounded-lg` |
| Add button | `bg-foreground text-background rounded-xl` |
| Warning banner | `border-warning/40 bg-warning/10 text-warning-foreground` |

### WeekColumnHeaders

| Element | Styling |
|---------|---------|
| Header row | `flex border-b sticky top-0 z-10 bg-card` |
| Week gutter | `w-24 border-r bg-card` |
| Day label | `text-[11px] tracking-wider` |
| Default day number | `text-foreground` |
| Today label | `text-primary` |
| Today chip | `bg-primary text-primary-foreground` |
| Today column background | `bg-primary/5` |

---

## Event Cards

### Status and Variant Colors

Timeline cards use semantic state colors in the active views:

| State | Card Classes |
|-------|--------------|
| Default scheduled | `bg-primary/10 text-primary border-primary/20` |
| Completed | `bg-success/10 text-success border-success/20` |
| Cancelled | `bg-destructive/10 text-destructive border-destructive/20` |
| Joinable / remote | `bg-info/10 text-info border-info/20` |

Shared schedule data also supports `EventVariant = 'chart1' | 'chart2' | 'chart3' | 'chart4' | 'neutral' | 'inverse'` in `scheduleTypes.ts` for participant chips, richer cards, and non-status visual differentiation.

### ScheduleEventCard Shell

```tsx
<div className={cn(
  "absolute left-1 right-1 rounded-lg border p-2 text-left transition-all hover:shadow-md",
  getEventColor(event),
  selectedEventId === event.id && "ring-2 ring-ring shadow-md"
)}>
```

| Property | Value |
|----------|-------|
| Position | `absolute left-1 right-1` |
| Radius | `rounded-lg` (8px) |
| Padding | `p-2` |
| Hover | `hover:shadow-md` |
| Selected state | `ring-2 ring-ring shadow-md` |

---

## CurrentTimeIndicator

```tsx
<div className="absolute left-0 right-0 z-20 flex items-center">
  <div className="w-16 shrink-0 flex items-center justify-center">
    <span className="rounded-full bg-chart-1 px-2 py-1 text-[10px] font-semibold text-foreground">
      {timeLabel}
    </span>
  </div>
  <div className="flex-1 border-t-2 border-dashed border-chart-1/60" />
</div>
```

| Property | Value |
|----------|-------|
| Position | Calculated from current time |
| Color | `bg-chart-1`, `border-chart-1/60` |
| Z-index | `z-20` |
| Updates | Every 60 seconds |

---

## Event Positioning Logic

```typescript
const top = (startMinutes / (24 * 60)) * (TIME_SLOTS.length * SLOT_HEIGHT);
const height = Math.max(
  40,
  ((endMinutes - startMinutes) / (24 * 60)) * (TIME_SLOTS.length * SLOT_HEIGHT)
);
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
  startTime: string;
  endTime: string;
  dayIndex: number;
  color: 'chart1' | 'chart2' | 'chart3' | 'chart4' | 'neutral' | 'inverse';
  type: 'emergency' | 'diagnostic' | 'planning' | 'online' | 'followup' | 'education' | 'results' | 'interns' | 'article';
  startsAt?: string;
  endsAt?: string;
  status?: string;
  joinable?: boolean;
  participants?: Array<{ name: string; initials: string; color: string }>;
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
| `WeekTimelineView.tsx` | Week timeline grid |
| `DayTimelineView.tsx` | Single-day schedule |
| `MonthTimelineView.tsx` | Month overview |
| `CurrentTimeIndicator.tsx` | "Now" line |
| `scheduleTypes.ts` | TypeScript types |
| `mockScheduleData.ts` | Mock events |

---

## Modification Checklist

- [ ] Keep 48 half-hour time slots and week-view slot height in sync
- [ ] Verify CurrentTimeIndicator updates
- [ ] Test event positioning math
- [ ] Keep status colors on semantic tokens and shared event variants on chart tokens
- [ ] Run `pnpm nx run web:build` to verify
