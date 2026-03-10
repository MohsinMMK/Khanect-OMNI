# RightSidebar Component Documentation

> **Last Updated:** March 2026  
> **File:** `apps/web/src/features/dashboard/components/RightSidebar.tsx`  
> **Child Component:** `apps/web/src/features/dashboard/components/Timeline.tsx`  
> **Layout Integration:** `apps/web/src/components/shared/layout/UniversalLayout.tsx`

---

## Overview

The RightSidebar is a dynamic-width panel (`w-fit`) displayed on the right side of the admin dashboard. It contains two main sections:

1. **Calendar Section** - Monthly calendar using shadcn `Calendar` component with week numbers
2. **Timeline Section** - Today's events with duration-based card heights and glass card styling

**Visibility:** Controlled by `UniversalLayout` - hidden on `/patients`, `/schedule`, `/statistics`, `/settings`, `/documents`, and `/billing` pages.

---

## Component Structure

```
RightSidebar (w-fit, shrink-0, bg-background, flex-col, h-full)
├── Scrollable Content (flex-1, overflow-y-auto, p-6, gap-4, scrollbar-hide)
│   ├── Calendar Section (w-fit)
│   │   ├── Calendar (shadcn component, mode="single", showWeekNumber)
│   │   └── Action Buttons Row (mt-6 gap-2)
│   │       ├── [Add event] (flex-1, bg-foreground, rounded-lg)
│   │       ├── [Sync icon] (variant="outline", size="icon")
│   │       └── [Calendar icon] (variant="outline", size="icon")
│   ├── Divider (h-px bg-border)
│   └── Timeline Component
│       ├── Date Header (March 9)
│       ├── Column Headers (Time / Today's timeline)
│       └── Timeline Events (absolute positioned cards)
└── (No footer - removed in recent update)
```

---

## Calendar Section

### Implementation

Uses the shadcn `Calendar` component from `@/components/ui/calendar`:

```tsx
<Calendar
  mode="single"
  showWeekNumber
  month={selectedDate}
  selected={selectedDate}
  onSelect={setSelectedDate}
  formatters={{ formatWeekNumberHeader: () => "W" }}
  classNames={{ week_number_header: "text-muted-foreground/20 text-xs font-medium" }}
/>
```

### Reference Date System

The calendar uses a **fixed reference date** for consistent demo/development experience:

```typescript
// apps/web/src/features/dashboard/lib/reference-date.ts
const DASHBOARD_REFERENCE_TIMESTAMP = Date.UTC(2026, 2, 9, 12, 0, 0)
export const DASHBOARD_REFERENCE_DATE_LABEL = 'March 9'

export function createDashboardReferenceDate() {
  return new Date(DASHBOARD_REFERENCE_TIMESTAMP)  // March 9, 2026
}
```

**Usage in component:**
```tsx
const [selectedDate, setSelectedDate] = useState<Date | undefined>(
  () => createDashboardReferenceDate()
)
```

### Action Buttons

| Button | Icon | Variant | Size | Classes |
|--------|------|---------|------|---------|
| Add event | Plus | default (filled) | sm | `flex-1 bg-foreground text-background hover:bg-foreground/90 rounded-lg` |
| Sync | RefreshCw | outline | icon | `h-8 w-8` |
| Calendar | Calendar | outline | icon | `h-8 w-8` |

---

## Timeline Section

### File: `apps/web/src/features/dashboard/components/Timeline.tsx`

### Time Range

- **Hours:** 00:00 - 24:00 (24-hour format)
- **Slots:** 48 slots × 30 minutes each
- **Slot Height:** 64px
- **Total Height:** 3,072px (scrollable)

### Current Time Indicator

- Red horizontal line at current time
- Shows current time label (HH:mm format)
- Auto-scrolls to center current time on load

### Event Generation

- Events are generated deterministically based on selected date
- Same date = same events (for demo consistency)
- Different dates = different events
- 3-12 events per day with realistic hospital distribution

### Layout Measurements

| Element | Size | Notes |
|---------|------|-------|
| Container | Full width | Flex row layout |
| Time Column | `w-14` (56px) | Fixed width, 24h labels |
| Events Column | `flex-1 ml-2` | Fills remaining space |
| Slot Height | `64px` | Each 30-min interval |
| Card Gap | `4px` | Subtracted from card height |
| Card Padding | `p-2` | Internal padding |
| Card Radius | `rounded-lg` | 8px border radius |
| Timeline Height | `400px` | Scrollable container |

### Time Column Structure

```
Time Column (w-12, relative)
├── Vertical Line (absolute, w-px, centered, bg-muted-foreground/20)
└── Time Slots (h-22 each)
    └── Time Label (text-xs, -mt-2, z-10)
        ├── Default: bg-muted text-muted-foreground
        └── Highlighted: bg-primary/20 rounded-full text-foreground
```

### Events Column Structure

```
Events Column (flex-1, ml-2, relative)
└── Event Cards (absolute positioned, glass card effect)
    ├── Decorative Blur Orbs (bg-foreground/5, bg-muted)
    ├── Icon Circle (h-9 w-9, bg-muted/50, backdrop-blur, border-border)
    │   └── Icon (h-4 w-4 text-foreground/70)
    └── Content (relative z-10)
        ├── Title (text-sm font-semibold text-foreground)
        ├── Time Range (text-xs text-muted-foreground/70)
        ├── Location (text-xs text-muted-foreground, optional)
        └── Participants (avatars, optional)
```

### Glass Card Styling

```tsx
// Card shell
className="group absolute left-0 right-0 rounded-xl border border-border 
  bg-card shadow-elevated p-3 overflow-hidden 
  transition-all duration-200 
  hover:-translate-y-0.5 hover:border-border/80 hover:shadow-xl"

// Decorative blur orbs
<div className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 
  rounded-full bg-foreground/5 blur-3xl transition-opacity duration-200 
  group-hover:opacity-90" />
<div className="pointer-events-none absolute -bottom-10 -left-8 h-24 w-24 
  rounded-full bg-muted blur-3xl" />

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
  const [startHour, startMin] = startTime.split(':').map(Number)
  const [endHour, endMin] = endTime.split(':').map(Number)
  const startMinutes = startHour * 60 + startMin
  const endMinutes = endHour * 60 + endMin
  return Math.max(1, Math.ceil((endMinutes - startMinutes) / 30))
}
```

### Time Slots Array

```typescript
const timeSlots = [
  '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00'
]
```

### Event Data Structure

```typescript
type TimelineEvent = {
  id: string
  time: string           // Start time "HH:MM"
  endTime: string        // End time "HH:MM"
  title: string
  location?: string
  icon: 'stethoscope' | 'flask' | 'users' | 'ambulance' | 'activity'
  participants?: { name: string; avatar?: string }[]
  isHighlighted?: boolean
}
```

**Note:** The `color` field was removed from the type - styling is now handled via CSS classes.

### Icon Components

```typescript
import { 
  Stethoscope, 
  FlaskConical, 
  Users, 
  Ambulance, 
  Activity 
} from '@/components/icons/phosphor'

const iconComponents = {
  stethoscope: Stethoscope,
  flask: FlaskConical,
  users: Users,
  ambulance: Ambulance,
  activity: Activity,
}
```

### Highlighted Event Styling

- **Time label:** `bg-primary/20 rounded-full text-foreground`
- **Icon circle:** `ring-2 ring-offset-2 ring-border`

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

| Event | Time | Duration | Slots |
|-------|------|----------|-------|
| Emergency visit | 07:00-07:30 | 30 min | 1 |
| Diagnostic test | 07:30-07:55 | 25 min | 1 |
| Team daily planning | 08:00-09:00 | 60 min | 2 |
| Patient Consultation | 09:00-09:45 | 45 min | 2 |

---

## Layout Integration (UniversalLayout)

The RightSidebar is controlled by `UniversalLayout.tsx`:

```tsx
// Right sidebar visibility logic
const shouldShowRightSidebar = (() => {
  switch (persona) {
    case "admin":
      return (
        !pathname?.startsWith("/patients") &&
        !pathname?.startsWith("/schedule") &&
        !pathname?.startsWith("/statistics") &&
        !pathname?.startsWith("/settings") &&
        !pathname?.startsWith("/documents") &&
        !pathname?.startsWith("/billing")
      )
    // ... other personas
  }
})()
```

**Hidden on admin pages:**
- `/patients` - Patient management
- `/schedule` - Scheduling
- `/statistics` - Analytics
- `/settings` - Configuration
- `/documents` - Document management
- `/billing` - Billing/invoices

**Shown on:**
- `/` (dashboard home)
- `/facilities/*` (except specific exclusions)

---

## Provider Right Sidebar

**File:** `apps/web/src/features/provider/components/ProviderRightSidebar.tsx`

A separate implementation for the provider persona with live data:

| Feature | Admin RightSidebar | ProviderRightSidebar |
|---------|-------------------|---------------------|
| Data source | Static mock data | Live API (`fetchProviderSidebarData`) |
| Calendar date | Reference date (Mar 9) | Real-time `new Date()` |
| Stats | None | Completed, Pending, Alerts |
| Schedule | Hardcoded timeline | Dynamic appointments |
| Tenant context | No | Yes (`useTenant()`) |
| Loading states | No | Yes |
| Error handling | No | Warning messages |

### Provider Stats Structure

```typescript
interface ProviderSidebarStats {
  seenToday: number
  pending: number
  alerts: number
}
```

---

## Visual Reference

```
┌──────────────────────────────────────────┐
│                                          │
│   <March 2026>                           │  ← shadcn Calendar header
│   MO TU WE TH FR SA SU   W               │
│                1  2  3  4   W9           │
│    5  6  7  8  9 10 11 12   W10          │
│   ...                                    │
│                                          │
├──────────────────────────────────────────┤
│ [+ Add event    ] [↻] [📅]               │  ← Action buttons
├──────────────────────────────────────────┤
│ ──────────────────────────────────────── │  ← Divider
├──────────────────────────────────────────┤
│ March 9                                  │  ← Date header (reference date)
│ Time    Today's timeline          [All▼] │  ← Column headers + filter
├──────────────────────────────────────────┤
│ 07:00 │ ┌──── Glass Card ──────────────┐ │  ← bg-card shadow-elevated
│   │   │ │ 🚑 Emergency visit           │ │    + blur orbs + hover lift
│   │   │ │    07:00 - 07:30             │ │
│ 07:30 │ ├──── Glass Card ──────────────┤ │
│   │   │ │ 🧪 Diagnostic test           │ │
│   │   │ │    07:30 - 07:55             │ │
│ 08:00 │ ├──── Glass Card ──────────────┤ │  ← Highlighted (ring-2)
│   │   │ │ 👥 Team daily planning       │ │
│   │   │ │    08:00 - 09:00             │ │  ← 2 slots (176px - 6px)
│ 08:30 │ │    East camp, Room 200       │ │
│   │   │ │    [👤][👤][👤]              │ │  ← Participant avatars
│ 09:00 │ ├──── Glass Card ──────────────┤ │
│   │   │ │ 🩺 Patient Consultation      │ │
│   │   │ │    09:00 - 09:45             │ │  ← 2 slots
│ 09:30 │ │    West camp, Room 312       │ │
│   │   │ │                              │ │
│ 10:00 │ └──────────────────────────────┘ │
│                                          │
└──────────────────────────────────────────┘
        ↑
   No footer (removed)
```

---

## Testing

**File:** `apps/web/src/features/dashboard/components/RightSidebar.test.tsx`

```typescript
describe('RightSidebar', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-01-15T10:00:00.000Z'))
  })

  it('renders the fixed dashboard mock date instead of the current runtime date', () => {
    render(<RightSidebar />)
    expect(screen.getByText('March 2026')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'March 9' })).toBeInTheDocument()
  })
})
```

Tests verify that the reference date (March 2026) is displayed regardless of the actual system time.

---

## Dark Mode Support

| Element | Light Mode | Dark Mode |
|---------|------------|-----------|
| Sidebar BG | `bg-background` | (inherits via token) |
| Card BG | `bg-card` | (inherits via token) |
| Card Border | `border-border` | (inherits via token) |
| Card Shadow | `shadow-elevated` | (inherits via token) |
| Avatar Border | `border-background` | (inherits via token) |
| Overflow Avatar BG | `bg-muted` | (inherits via token) |

---

## Dependencies

### RightSidebar
```typescript
import { Plus, RefreshCw, Calendar as CalendarIcon } from '@/components/icons/phosphor'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Timeline } from './Timeline'
import { createDashboardReferenceDate } from '../lib/reference-date'
```

### Timeline
```typescript
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ChevronDown, Stethoscope, FlaskConical, Users, Ambulance, Activity } from '@/components/icons/phosphor'
import { DASHBOARD_REFERENCE_DATE_LABEL } from '../lib/reference-date'
```

---

## Key Modifications History

1. **March 2026 - Width Change:** Changed from fixed `w-96` to `w-fit` for dynamic sizing
2. **March 2026 - Calendar Migration:** Replaced custom calendar with shadcn `Calendar` component
3. **March 2026 - Reference Date:** Added fixed reference date (March 9, 2026) system
4. **March 2026 - Footer Removal:** Removed "View all details" fixed footer button
5. **March 2026 - Layout Integration:** Now controlled by `UniversalLayout` instead of `AppShell`
6. **Slot Height Increase:** Changed from `48px` to `80px`, then to `88px` for better card visibility
7. **Header Alignment:** Added `w-12` to "Time" label and `ml-2` to "Today's timeline"
8. **Gap Reduction:** Changed container `gap-8` to `gap-4` between calendar and timeline
9. **Card Sizing:** Updated icon to `h-9 w-9`, padding to `p-3`, gap to `6px`
10. **Card Radius:** Timeline cards updated to `rounded-xl` (12px)
11. **Button Styling:** Add Event button updated to `rounded-lg` (not pill shape anymore)
12. **Glass Card Effect:** Timeline cards use `bg-card shadow-elevated` with decorative blur orbs
13. **Sidebar Background:** Changed from `bg-cream` to `bg-background` (semantic token)
14. **File Relocation:** Moved from `src/components/dashboard/` to `src/features/dashboard/components/`

---

## Modification Checklist

When modifying the RightSidebar or Timeline:

- [ ] Update slot height in BOTH time column (`h-XX`) AND events column (`slotHeight = XX`)
- [ ] Keep header widths aligned with columns (`w-12` for time, `ml-2` for events)
- [ ] Maintain card height calculation: `slots * slotHeight - gap`
- [ ] Test with events of different durations (30min, 45min, 60min)
- [ ] Verify glass card blur orbs are inside `overflow-hidden` container
- [ ] Update reference date in `reference-date.ts` if demo date needs to change
- [ ] Run `pnpm nx run web:build` to check for errors
- [ ] Run `pnpm --filter @khanect/web exec vitest run` for tests

---

## Related Files

| File | Purpose |
|------|---------|
| `RightSidebar.tsx` | Main admin right sidebar component |
| `Timeline.tsx` | Timeline visualization with events |
| `reference-date.ts` | Fixed reference date utility |
| `RightSidebar.test.tsx` | Component tests |
| `UniversalLayout.tsx` | Layout wrapper controlling sidebar visibility |
| `ProviderRightSidebar.tsx` | Provider variant with live data |
