# Right Sidebar Component Specification

> **File:** `src/features/dashboard/components/RightSidebar.tsx`  
> **Child:** `Timeline.tsx`  
> **Layout:** `UniversalLayout`  
> **Last Updated:** 2026-03-16

---

## Overview

Dynamic-width right panel containing Calendar section (shadcn Calendar) and Timeline section (today's events with duration-based card heights and glass card styling).

---

## Component Structure

```
RightSidebar (w-fit, shrink-0, bg-background)
├── Scrollable Content (flex-1, overflow-y-auto, p-6, gap-4)
│   ├── Calendar Section (w-fit)
│   │   ├── Calendar (shadcn, mode="single", showWeekNumber)
│   │   └── Action Buttons Row (mt-6 gap-2)
│   │       ├── [Add event] (flex-1, bg-foreground, rounded-lg)
│   │       ├── [Sync icon] (variant="outline", size="icon")
│   │       └── [Calendar icon] (variant="outline", size="icon")
│   ├── Divider (h-px bg-border)
│   └── Timeline Component
│       ├── Date Header (March 9)
│       ├── Column Headers (Time / Today's timeline)
│       └── Timeline Events (absolute positioned cards)
```

---

## Layout Measurements

| Element | Value | Notes |
|---------|-------|-------|
| Container | `w-fit` | Dynamic width (~384px) |
| Background | `bg-background` | Semantic token |
| Padding | `p-6` (24px) | Content padding |
| Gap | `gap-4` | Between sections |
| Scroll | `overflow-y-auto` | Hidden scrollbar |

---

## Calendar Section

### Implementation

```tsx
<Calendar
  mode="single"
  showWeekNumber
  month={selectedDate}
  selected={selectedDate}
  onSelect={setSelectedDate}
  formatters={{ formatWeekNumberHeader: () => "W" }}
  classNames={{ 
    week_number_header: "text-muted-foreground/20 text-xs font-medium" 
  }}
/>
```

### Reference Date System

```typescript
const DASHBOARD_REFERENCE_TIMESTAMP = Date.UTC(2026, 2, 9, 12, 0, 0);
export const DASHBOARD_REFERENCE_DATE_LABEL = 'March 9';

export function createDashboardReferenceDate() {
  return new Date(DASHBOARD_REFERENCE_TIMESTAMP);  // March 9, 2026
}
```

### Action Buttons

| Button | Icon | Variant | Size | Classes |
|--------|------|---------|------|---------|
| Add event | Plus | default | sm | `flex-1 bg-foreground text-background hover:bg-foreground/90 rounded-lg` |
| Sync | RefreshCw | outline | icon | `h-8 w-8` |
| Calendar | Calendar | outline | icon | `h-8 w-8` |

---

## Timeline Section

### Time Range

| Property | Value |
|----------|-------|
| Hours | 00:00 - 24:00 (24-hour) |
| Slots | 48 slots × 30 minutes |
| Slot Height | 64px (4rem = h-16) |
| Total Height | 3,072px |

### Current Time Indicator

```tsx
<div className="absolute left-0 right-0 z-10 flex items-center">
  <div className="h-2.5 w-2.5 rounded-full bg-destructive" />
  <div className="h-px flex-1 bg-destructive" />
</div>
```

| Property | Value |
|----------|-------|
| Color | `bg-destructive` |
| Position | Calculated from current time |
| Updates | Real-time |

### Event Card Styling (Glass)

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

---

## Timeline Layout Measurements

| Element | Size | Notes |
|---------|------|-------|
| Time Column | `w-14` (56px) | Fixed width |
| Events Column | `flex-1 ml-2` | Fills remaining |
| Slot Height | `64px` | Each 30-min interval |
| Card Gap | `4px` | Subtracted from height |
| Card Padding | `p-3` | Internal padding |
| Card Radius | `rounded-xl` | 12px |

### Card Positioning

```typescript
const slotHeight = 64; // h-16
const startIndex = timeSlots.indexOf(event.time);
const slots = getEventSlots(event.time, event.endTime);
const topPosition = startIndex * slotHeight;
const cardHeight = slots * slotHeight - 4; // 4px gap
```

---

## Event Data Structure

```typescript
type TimelineEvent = {
  id: string;
  time: string;           // Start time "HH:MM"
  endTime: string;        // End time "HH:MM"
  title: string;
  location?: string;
  icon: 'stethoscope' | 'flask' | 'users' | 'ambulance' | 'activity';
  participants?: { name: string; avatar?: string }[];
  isHighlighted?: boolean;
};
```

---

## Sample Events

| Event | Time | Duration | Slots |
|-------|------|----------|-------|
| Emergency visit | 07:00-07:30 | 30 min | 1 |
| Diagnostic test | 07:30-07:55 | 25 min | 1 |
| Team daily planning | 08:00-09:00 | 60 min | 2 |
| Patient Consultation | 09:00-09:45 | 45 min | 2 |

---

## Styling Rules

### Header Alignment

```tsx
<div className="flex text-sm">
  <span className="w-14 text-center text-muted-foreground">Time</span>
  <span className="ml-2 font-medium text-foreground">Today's timeline</span>
</div>
```

### Highlighted Event

- **Time label:** `bg-primary/20 rounded-full text-foreground`
- **Icon circle:** `ring-2 ring-offset-2 ring-border`

---

## Color Tokens

| Token | Usage |
|-------|-------|
| `bg-background` | Sidebar background |
| `bg-card` | Event card background |
| `border-border` | Card borders |
| `shadow-elevated` | Card shadow |
| `bg-destructive` | Current time indicator |
| `text-muted-foreground` | Secondary text |

---

## Provider Variant

**File:** `src/features/provider/components/ProviderRightSidebar.tsx`

| Feature | Admin RightSidebar | ProviderRightSidebar |
|---------|-------------------|---------------------|
| Data | Static mock | Live API |
| Calendar | Reference date | Real-time `new Date()` |
| Stats | None | Completed, Pending, Alerts |
| Schedule | Hardcoded | Dynamic appointments |
| Tenant context | No | Yes (`useTenant()`) |
| Loading states | No | Yes |

---

## Responsive Behavior

| Breakpoint | Behavior |
|------------|----------|
| Desktop | Visible, fixed width |
| Tablet | Hidden or collapsible |
| Mobile | Hidden |

---

## Related Files

| File | Purpose |
|------|---------|
| `RightSidebar.tsx` | Admin right sidebar |
| `Timeline.tsx` | Timeline visualization |
| `reference-date.ts` | Fixed reference date |
| `ProviderRightSidebar.tsx` | Provider variant |
| `UniversalLayout.tsx` | Layout controller |

---

## Modification Checklist

- [ ] Update slot height in BOTH time column AND events column
- [ ] Keep header widths aligned with columns (`w-14` for time)
- [ ] Maintain card height calculation: `slots * slotHeight - gap`
- [ ] Test with different duration events
- [ ] Verify glass card blur orbs inside `overflow-hidden`
- [ ] Update reference date if demo date changes
- [ ] Run `pnpm nx run web:build` to verify
