# Schedule Page Specification
Last Updated: 2026-02-26


> **Files:**
>
> - `src/features/schedule/pages/SchedulePageContent.tsx` — Page composition
> - `src/features/schedule/components/ScheduleHeader.tsx` — Header with date nav
> - `src/features/schedule/components/WeekColumnHeaders.tsx` — Day column headers
> - `src/features/schedule/components/WeekGrid.tsx` — Time grid with event cards
> - `src/features/schedule/components/ScheduleEventCard.tsx` — Event card renderer
> - `src/features/schedule/components/CurrentTimeIndicator.tsx` — Red "now" line
> - `src/features/schedule/components/scheduleTypes.ts` — Type definitions
> - `src/features/schedule/components/mockScheduleData.ts` — Mock event data
>   **Last Updated:** February 2026

---

## Overview

A weekly calendar view with a time grid, day columns, and event cards. The RightSidebar is hidden on this page. Events are positioned by time slot and are color-coded by type.

---

## Architecture

```
SchedulePageContent
├── ScheduleHeader (month/year, date nav, view toggle, add button)
├── WeekColumnHeaders (day columns with date numbers)
└── Scrollable Grid Container
    ├── Time Labels (left column, hourly)
    └── WeekGrid (7-column grid)
        ├── Grid Lines (hourly guidance)
        ├── CurrentTimeIndicator (red line, current time)
        └── ScheduleEventCard × N (positioned events)
```

---

## Route Integration

- Layout: `src/app/(dashboard)/layout.tsx`
- Layout Component: `UniversalLayout` with `persona="admin"`
- RightSidebar: **hidden** on `/schedule` route

---

## Grid Constants

```typescript
const HOUR_HEIGHT = 64; // 4rem per hour row
const START_HOUR = 6; // 6 AM start
const END_HOUR = 20; // 8 PM end
const DAYS_IN_WEEK = 7;
```

---

## Event Card Styling

### Color Variants

Events use muted semantic accent backgrounds with matching icon circles:

| Variant | Card Background       | Icon Background       |
| ------- | --------------------- | --------------------- |
| Pink    | `bg-accent-pink/30`   | `bg-accent-pink/60`   |
| Yellow  | `bg-accent-yellow/30` | `bg-accent-yellow/60` |
| Sage    | `bg-accent-sage/30`   | `bg-accent-sage/60`   |
| Sky     | `bg-accent-sky/30`    | `bg-accent-sky/60`    |

> **Note:** Schedule events intentionally retain accent color tints at 30% opacity for visual differentiation between event types. This is a design choice for the calendar context, unlike the monochromatic approach on other pages.

### ScheduleEventCard Shell

```tsx
<div className={cn(
  "absolute inset-x-0.5 rounded-lg p-2 overflow-hidden",
  "transition-all duration-200 hover:shadow-md cursor-pointer",
  colorVariants[event.color]
)}>
```

| Property | Value                  | Notes                    |
| -------- | ---------------------- | ------------------------ |
| Position | `absolute inset-x-0.5` | Fills column with margin |
| Radius   | `rounded-lg` (8px)     | Smaller than bento cards |
| Padding  | `p-2`                  | Compact for grid cells   |
| Hover    | `hover:shadow-md`      | Subtle elevation         |

---

## CurrentTimeIndicator

```tsx
<div className="absolute left-0 right-0 z-10 flex items-center">
  <div className="h-2.5 w-2.5 rounded-full bg-destructive" />
  <div className="h-px flex-1 bg-destructive" />
</div>
```

- Position: Calculated from current time relative to grid
- Color: `bg-destructive` (red dot + red line)
- Z-index: `z-10` above event cards

---

## ScheduleHeader

| Element     | Styling                                                    |
| ----------- | ---------------------------------------------------------- |
| Month/Year  | `text-foreground font-semibold`                            |
| Nav Buttons | `ghost` variant, `ChevronLeft`/`ChevronRight` icons        |
| View Toggle | `text-muted-foreground` inactive, `text-foreground` active |
| Add Button  | `bg-foreground text-background rounded-full`               |

---

## WeekColumnHeaders

| Element         | Styling                                       |
| --------------- | --------------------------------------------- |
| Container       | `grid grid-cols-7 gap-px`                     |
| Day Name        | `text-xs text-muted-foreground uppercase`     |
| Day Number      | `text-sm text-foreground font-medium`         |
| Today Highlight | `bg-accent-pink rounded-full text-foreground` |
| Background      | `bg-card`                                     |

---

## Styling Rules

- Grid background: `bg-background`
- Grid lines: `border-border`
- Time labels: `text-xs text-muted-foreground`
- Card surfaces: `bg-card` for headers, accent tints for events
- No hardcoded hex colors except accent tints at 30% opacity

---

## Key Modifications History

1. **Spacing Normalization**: Updated to use design token spacing scale
2. **Current Time Indicator**: Using `bg-destructive` instead of hardcoded red
3. **File Relocation (Feb 2026)**: Moved from `src/components/schedule/` to `src/features/schedule/`

---

## Modification Checklist

- [ ] Maintain event positioning math (HOUR_HEIGHT × hours from start)
- [ ] Keep accent tints at 30% opacity for readability
- [ ] Verify CurrentTimeIndicator updates in real-time
- [ ] Test responsive behavior (scroll on smaller screens)
- [ ] Ensure RightSidebar hidden on this route
- [ ] Run `bun run build` to check for errors

