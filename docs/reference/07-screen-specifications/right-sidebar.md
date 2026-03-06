# RightSidebar Component Documentation
Last Updated: 2026-02-26


> **File:** `src/features/dashboard/components/RightSidebar.tsx`
> **Child Component:** `src/features/dashboard/components/Timeline.tsx`
> **Last Updated:** February 2026

---

## Overview

The RightSidebar is a fixed-width panel (384px / `w-96`) displayed on the right side of the dashboard. It contains two main sections:

1. **Calendar Section** - Mini monthly calendar with week numbers
2. **Timeline Section** - Today's events with duration-based card heights and glass card styling

---

## Component Structure

```
RightSidebar (w-96, shrink-0, bg-background, flex-col, h-full)
├── Scrollable Content (flex-1, overflow-y-auto, p-6, gap-4, scrollbar-hide)
│   ├── Calendar Section
│   │   ├── Month Header (prev/next buttons + accent-pink pill month label)
│   │   ├── Day Headers (MO TU WE TH FR SA SU + week number spacer)
│   │   ├── Calendar Grid (7 day columns + week number column)
│   │   └── Action Buttons (Add event rounded-full + Sync + Calendar icons)
│   ├── Divider (h-px bg-border)
│   └── Timeline Component
└── Fixed Footer (p-6, pt-0)
    └── "View all details" Button (bg-foreground text-background rounded-full)
```

---

## Calendar Section

### Layout Measurements

| Element            | Size              | Notes                         |
| ------------------ | ----------------- | ----------------------------- |
| Month Header       | `mb-6`            | Space below header            |
| Nav Buttons        | `h-7 w-7`         | Ghost variant                 |
| Month Pill         | `px-4 py-1`       | `bg-accent-pink rounded-full` |
| Day Headers        | `text-[10px]`     | Muted foreground              |
| Day Cells          | `h-8 w-8`         | Rounded full buttons          |
| Week Numbers       | `w-8 text-[10px]` | Right column, 60% opacity     |
| Action Buttons Row | `mt-6 gap-2`      | Below calendar grid           |

### Grid Structure

```
grid-cols-[repeat(7,1fr)_auto]
```

- 7 equal columns for days (Monday-Sunday)
- Auto column for week number on the right

### Styling

| State       | Classes                                        |
| ----------- | ---------------------------------------------- |
| Default Day | `text-foreground hover:bg-muted`               |
| Today       | `bg-accent-pink text-foreground font-semibold` |
| Week Number | `text-muted-foreground/60`                     |

### Helper Functions

```typescript
// Get ISO week number for a date
function getWeekNumber(date: Date): number;
```

---

## Timeline Section

### File: `src/features/dashboard/components/Timeline.tsx`

### Layout Measurements

| Element       | Size            | Notes                       |
| ------------- | --------------- | --------------------------- |
| Container     | Full width      | Flex row layout             |
| Time Column   | `w-12` (48px)   | Fixed width, centered text  |
| Events Column | `flex-1 ml-2`   | Fills remaining space       |
| Slot Height   | `88px` (`h-22`) | Each 30-min interval        |
| Card Gap      | `6px`           | Subtracted from card height |
| Card Padding  | `p-3`           | Internal padding            |
| Card Radius   | `rounded-xl`    | 12px border radius          |

### Time Column Structure

```
Time Column (w-12, relative)
├── Vertical Line (absolute, w-px, centered)
└── Time Slots (h-22 each)
    └── Time Label (text-xs, -mt-2 to align with slot top)
```

### Events Column Structure

```
Events Column (flex-1, ml-2, relative)
└── Event Cards (absolute positioned, glass card effect)
    ├── Decorative Blur Orbs (bg-foreground/5, bg-muted)
    ├── Icon Circle (h-9 w-9, bg-muted/50, backdrop-blur, border-border)
    └── Content (relative z-10)
        ├── Title (text-sm font-semibold text-foreground)
        ├── Time Range (text-xs text-muted-foreground/70)
        ├── Location (text-xs text-muted-foreground, optional)
        └── Participants (avatars, optional)
```

### Glass Card Styling (Event Cards)

Each timeline event card uses the same glass effect as bento cards:

```tsx
// Card shell
className="group absolute left-0 right-0 rounded-xl border border-border bg-card shadow-elevated p-3 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-border/80 hover:shadow-xl"

// Decorative blur orbs
<div className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-foreground/5 blur-3xl transition-opacity duration-200 group-hover:opacity-90" />
<div className="pointer-events-none absolute -bottom-10 -left-8 h-24 w-24 rounded-full bg-muted blur-3xl" />

// Icon circle
className="h-9 w-9 rounded-full bg-muted/50 backdrop-blur-[2px] border border-border"
```

### Card Positioning Logic

```typescript
const slotHeight = 88; // 5.5rem = 88px per 30-min slot (h-22)
const startIndex = timeSlots.indexOf(event.time);
const slots = getEventSlots(event.time, event.endTime);
const topPosition = startIndex * slotHeight;
const cardHeight = slots * slotHeight - 6; // 6px gap
```

### Duration Calculation

```typescript
function getEventSlots(startTime: string, endTime: string): number {
  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;
  return Math.max(1, Math.ceil((endMinutes - startMinutes) / 30));
}
```

### Time Slots Array

```typescript
const timeSlots = [
  "07:00",
  "07:30",
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
];
```

### Event Data Structure

```typescript
type TimelineEvent = {
  id: string;
  time: string; // Start time "HH:MM"
  endTime: string; // End time "HH:MM"
  title: string;
  location?: string;
  color: "pink" | "yellow" | "sage" | "sky";
  icon: "stethoscope" | "flask" | "users" | "ambulance" | "activity";
  participants?: { name: string; avatar?: string }[];
  isHighlighted?: boolean;
};
```

### Icon Components

```typescript
const iconComponents = {
  stethoscope: Stethoscope,
  flask: FlaskConical,
  users: Users,
  ambulance: Ambulance,
  activity: Activity,
};
```

### Highlighted Event Styling

- Time label: `bg-accent-pink/40 rounded-full`
- Icon: `ring-2 ring-offset-2 ring-border`

---

## Header Alignment

The Timeline header aligns with the columns below:

```tsx
<div className="flex text-sm">
  <span className="w-12 text-center text-muted-foreground">Time</span>
  <span className="ml-2 font-medium text-foreground">Today's timeline</span>
</div>
```

- "Time" label: `w-12 text-center` (matches time column)
- "Today's timeline": `ml-2` (matches events column margin)

---

## Sample Events

| Event                | Time        | Duration | Slots |
| -------------------- | ----------- | -------- | ----- |
| Emergency visit      | 07:00-07:30 | 30 min   | 1     |
| Diagnostic test      | 07:30-07:55 | 25 min   | 1     |
| Team daily planning  | 08:00-09:00 | 60 min   | 2     |
| Patient Consultation | 09:00-09:45 | 45 min   | 2     |

---

## Visual Reference

```
┌─────────────────────────────────────────┐
│  < Feb 2026 >                           │  ← Month Header (accent-pink pill)
├─────────────────────────────────────────┤
│ MO TU WE TH FR SA SU  W                 │  ← Day headers + Week col
│                    1   W5               │
│  3  4  5  6  7  8  9   W6               │
│ 10 11 12 13 14 15 16   W7               │  ← Today = accent-pink circle
│ ...                                     │
├─────────────────────────────────────────┤
│ [+ Add event] [↻] [📅]                  │  ← Action buttons
├─────────────────────────────────────────┤
│ ─────────────────────────────────────── │  ← Divider (h-px bg-border)
├─────────────────────────────────────────┤
│ February 1                              │  ← Date header
│ Time    Today's timeline         [All▾] │  ← Column headers + filter
├─────────────────────────────────────────┤
│ 07:00 │ ┌──── Glass Card ─────────────┐ │  ← bg-card shadow-elevated
│   │   │ │ 🚑 Emergency visit          │ │    + blur orbs + hover lift
│   │   │ │    07:00 - 07:30            │ │
│ 07:30 │ ├──── Glass Card ─────────────┤ │
│   │   │ │ 🧪 Diagnostic test          │ │
│   │   │ │    07:30 - 07:55            │ │
│ 08:00 │ ├──── Glass Card ─────────────┤ │  ← Highlighted (ring-2)
│   │   │ │ 👥 Team daily planning      │ │
│   │   │ │    08:00 - 09:00            │ │  ← 2 slots (176px - 6px)
│ 08:30 │ │    East camp, Room 200      │ │
│   │   │ │    [👤][👤][👤]             │ │  ← Participant avatars
│ 09:00 │ ├──── Glass Card ─────────────┤ │
│   │   │ │ 🩺 Patient Consultation     │ │
│   │   │ │    09:00 - 09:45            │ │  ← 2 slots
│ 09:30 │ │    West camp, Room 312      │ │
│   │   │ │                             │ │
│ 10:00 │ └─────────────────────────────┘ │
├─────────────────────────────────────────┤
│ [ View all details ]                    │  ← Fixed footer button
└─────────────────────────────────────────┘
```

---

## Dark Mode Support

| Element            | Light Mode          | Dark Mode            |
| ------------------ | ------------------- | -------------------- |
| Sidebar BG         | `bg-background`     | (inherits via token) |
| Card BG            | `bg-card`           | (inherits via token) |
| Card Border        | `border-border`     | (inherits via token) |
| Card Shadow        | `shadow-elevated`   | (inherits via token) |
| Avatar Border      | `border-background` | (inherits via token) |
| Overflow Avatar BG | `bg-muted`          | (inherits via token) |

---

## Dependencies

```typescript
// RightSidebar
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  RefreshCw,
  Calendar,
} from "@/components/icons/phosphor";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Timeline } from "./Timeline";

// Timeline
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Stethoscope,
  FlaskConical,
  Users,
  Ambulance,
  Activity,
  ChevronDown,
} from "@/components/icons/phosphor";
```

---

## Key Modifications History

1. **Slot Height Increase**: Changed from `48px` to `80px`, then to `88px` for better card visibility
2. **Header Alignment**: Added `w-12` to "Time" label and `ml-2` to "Today's timeline"
3. **Gap Reduction**: Changed container `gap-8` to `gap-4` between calendar and timeline
4. **Card Sizing**: Updated icon to `h-9 w-9`, padding to `p-3`, gap to `6px`
5. **Card Radius (Feb 2026)**: Timeline cards updated to `rounded-xl` (12px)
6. **Button Styling (Feb 2026)**: Add Event and View All Details buttons updated to `rounded-full` (pill shape)
7. **Glass Card Effect (Feb 2026)**: Timeline cards now use `bg-card shadow-elevated` with decorative blur orbs and hover lift effects, matching bento cards
8. **Sidebar Background (Feb 2026)**: Changed from `bg-cream` to `bg-background` (semantic token)
9. **File Relocation (Feb 2026)**: Moved from `src/components/dashboard/` to `src/features/dashboard/components/`

---

## Modification Checklist

When modifying the RightSidebar or Timeline:

- [ ] Update slot height in BOTH time column (`h-XX`) AND events column (`slotHeight = XX`)
- [ ] Keep header widths aligned with columns (`w-12` for time, `ml-2` for events)
- [ ] Maintain card height calculation: `slots * slotHeight - gap`
- [ ] Test with events of different durations (30min, 45min, 60min)
- [ ] Verify glass card blur orbs are inside `overflow-hidden` container
- [ ] Run `pnpm --dir apps/web run build` to check for errors

