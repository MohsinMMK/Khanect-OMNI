# Connected Master-Detail Card Pattern

> A UI layout where a list (Master) connects visually to a content panel (Detail) via shared background color and a unified card wrapper, creating a seamless tab-like selection effect.

---

## Overview

| Term           | Description                                                      |
| -------------- | ---------------------------------------------------------------- |
| **Master**     | Left column containing selectable items (Patient List)           |
| **Detail**     | Right panel showing selected item's full content (Visit Details) |
| **Wrapper**    | Single shared card container wrapping both panels                |
| **Connection** | Visual merge using matching `bg-zinc-700/80 backdrop-blur-xl` glassmorphism |

### Key UX Principle

> _"This list item is not just a button; it IS the context for the panel on the right."_

The visual connection reduces cognitive load by grounding the user in the navigation hierarchy.

---

## Implementation

### Layout Structure

```
┌─────────────────────────────────────────────────────────────────┐
│ Shared Card Wrapper (bg-card rounded-3xl border-border p-10)    │
│                                                                  │
│ Header Row                                                       │
│ ┌───────────────────────┐  ┌─────────────────────────────────┐  │
│ │ Patient's list  Today │  │ Visit details                   │  │
│ └───────────────────────┘  └─────────────────────────────────┘  │
│                                                                  │
│ Content (flex row, items-stretch)                                │
│ ┌───────────────────────┐┌──────────────────────────────────┐   │
│ │ Patient 1 (selected)  ││                                  │   │
│ │ ██████████████████████││  Visit Details Panel             │   │
│ ├───────────────────────╮│  (matching bg-zinc-700)          │   │
│ │ Patient 2             ││  Light-on-dark text              │   │
│ ├───────────────────────┤│                                  │   │
│ │ Patient 3             ││                                  │   │
│ └───────────────────────┘└──────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### File: `page.tsx` (Dashboard)

```tsx
{/* Unified Card Wrapper */}
<div className="bg-card rounded-3xl border border-border shadow-soft p-10">
  {/* Shared Header Row */}
  <div className="flex items-center gap-8 mb-4">
    <div className="flex items-center gap-4 flex-1">
      <h3 className="text-lg font-semibold text-foreground">Patient's list</h3>
      <button className="...">Today <ChevronDown /></button>
    </div>
    <div className="flex-1">
      <h3 className="text-lg font-semibold text-foreground">Visit details</h3>
    </div>
  </div>

  {/* Content Grid - Fixed height for 6 visible cards */}
  <div className="flex flex-col lg:flex-row h-[485px]">
    <div className="relative z-10 flex-1 overflow-y-auto overflow-x-visible scrollbar-hide">
      <PatientList ... />
    </div>
    <div className="flex-1 h-full">
      <VisitDetails
        ...
        selectedIndex={selectedIndex}
        totalPatients={patients.length}
      />
    </div>
  </div>
</div>
```

---

## Color System

### Selected State (Dark)

| Element              | Class                    |
| -------------------- | ------------------------ |
| Selected card bg     | `bg-zinc-700/80 backdrop-blur-xl` |
| Visit Details bg     | `bg-zinc-700/80 backdrop-blur-xl` |
| Primary text         | `text-white`             |
| Secondary text       | `text-zinc-400`          |
| Content text         | `text-zinc-200`          |
| Badges               | `bg-white/10 text-zinc-200 border-white/10` |
| Divider              | `bg-white/10`            |
| Button               | `bg-white/10 hover:bg-white/20 text-white`  |
| Critical badge       | `bg-red-500/20 text-red-400 border-red-500/30` |

### Visit Type Config (Icon Backgrounds)

```tsx
export const visitTypeConfig = {
  'Emergency Visit':    { iconBg: 'bg-zinc-800', selectedBg: 'bg-zinc-700/80' },
  'Routine Check-Up':   { iconBg: 'bg-zinc-600', selectedBg: 'bg-zinc-700/80' },
  'Video Consultation': { iconBg: 'bg-zinc-500', selectedBg: 'bg-zinc-700/80' },
  'Report':             { iconBg: 'bg-zinc-400', selectedBg: 'bg-zinc-700/80' },
}
```

---

## Concave Corners (InvertedCorner)

16px concave corners create smooth tab-like transitions between the selected card and the Visit Details panel.

### Logic by Position

| Selected Patient | Top Corner | Bottom Corner |
| ---------------- | ---------- | ------------- |
| First (index 0)  | None       | Yes           |
| Middle           | Yes        | Yes           |
| Last             | Yes        | None          |

### Visit Details Left-Side Rounding

| Selected Patient | Top-Left        | Bottom-Left     |
| ---------------- | --------------- | --------------- |
| First            | `rounded-tl-none` | `rounded-bl-2xl` |
| Middle           | `rounded-tl-2xl`  | `rounded-bl-2xl` |
| Last             | `rounded-tl-2xl`  | `rounded-bl-none` |

### Component: InvertedCorner

**File:** `src/components/dashboard/InvertedCorner.tsx`

```tsx
export function InvertedCorner({ position, size = 12, color, className }) {
  const isTop = position === 'top-right'
  return (
    <div className={cn(
      'absolute right-0 pointer-events-none hidden lg:block',
      color,
      isTop ? 'top-0 -translate-y-full' : 'bottom-0 translate-y-full',
    )} style={{ width: size, height: size }}>
      <div className="bg-card" style={{
        width: size, height: size,
        borderRadius: isTop
          ? `0 0 ${size}px 0`    // bottom-right for top corner
          : `0 ${size}px 0 0`,   // top-right for bottom corner
      }} />
    </div>
  )
}
```

### Integration in PatientList

```tsx
{isSelected && index > 0 && (
  <InvertedCorner position="top-right" color={config.selectedBg} size={16} />
)}
{isSelected && index < patients.length - 1 && (
  <InvertedCorner position="bottom-right" color={config.selectedBg} size={16} />
)}
```

---

## Component: PatientList

### Selection Styling

```tsx
className={cn(
  'group flex items-center gap-4 p-4 pr-32 cursor-pointer transition-all duration-200 relative overflow-visible',
  isSelected
    ? `${config.selectedBg} backdrop-blur-xl rounded-2xl rounded-r-none z-10 mr-0`
    : `bg-card hover:bg-muted border border-border hover:border-foreground/20 rounded-2xl mr-4 z-0 shadow-soft hover:shadow-elevated`
)}
```

| State          | Styling                            | Purpose                          |
| -------------- | ---------------------------------- | -------------------------------- |
| **Selected**   | `bg-zinc-XXX rounded-2xl`          | More rounded outer corners       |
| **Selected**   | `rounded-r-none mr-0`              | Flat right edge, flush to detail |
| **Selected**   | `overflow-visible z-10`            | Allow concave corners to show    |
| **Unselected** | `bg-card border-border rounded-2xl`| White card with subtle border    |
| **Unselected** | `mr-4`                             | Gap from right edge              |

### Text Colors (Selected vs Normal)

```tsx
// Name
<p className={cn("text-sm font-medium truncate", isSelected ? "text-white" : "text-foreground")}>
// Visit type
<p className={cn("text-xs truncate mt-0.5", isSelected ? "text-white/70" : "text-muted-foreground")}>
```

---

## Component: VisitDetails

### Dynamic Border Radius

```tsx
interface VisitDetailsProps {
  patient: Patient | null
  visitTypeColor?: string
  selectedIndex?: number
  totalPatients?: number
}

// Dynamic left-side rounding
const isFirst = selectedIndex === 0
const isLast = selectedIndex === totalPatients - 1

className={cn(
  "h-full p-6 space-y-5 bg-zinc-700/80 backdrop-blur-xl border-y border-r border-zinc-600/50 rounded-r-3xl overflow-hidden",
  isFirst ? "rounded-tl-none" : "rounded-tl-2xl",
  isLast ? "rounded-bl-none" : "rounded-bl-2xl",
)}
```

### GSAP Animation (Subtle)

```tsx
const tl = gsap.timeline({ defaults: { ease: 'power2.out', duration: 0.2 } })
tl.fromTo(containerRef.current, { opacity: 0.8 }, { opacity: 1 })
tl.fromTo(header, { opacity: 0 }, { opacity: 1 }, '-=0.1')
tl.fromTo(badges, { opacity: 0 }, { opacity: 1, stagger: 0.03 }, '-=0.1')
tl.fromTo(infoRows, { opacity: 0, x: -5 }, { opacity: 1, x: 0, stagger: 0.05 }, '-=0.1')
```

---

## Related Files

| File | Purpose |
| ---- | ------- |
| `src/components/dashboard/PatientList.tsx` | Master list with selection styling |
| `src/components/dashboard/VisitDetails.tsx` | Detail panel with dark theme + GSAP |
| `src/components/dashboard/InvertedCorner.tsx` | 12px concave corner component |
| `src/app/(dashboard)/dashboard/page.tsx` | Unified card wrapper layout |

---

## Quick Reference

```tsx
// Wrapper card
'bg-card rounded-3xl border border-border shadow-soft p-10'

// Selected patient card (glassmorphism, unified color)
`${config.selectedBg} backdrop-blur-xl rounded-2xl rounded-r-none z-10 mr-0`

// Non-selected patient card
'bg-card hover:bg-muted border border-border rounded-2xl mr-4 shadow-soft'

// Visit Details panel (glassmorphism)
'bg-zinc-700/80 backdrop-blur-xl border-y border-r border-zinc-600/50 rounded-r-3xl overflow-hidden'

// Container (fixed height for 6 cards, hidden scrollbar)
'flex flex-col lg:flex-row h-[485px]'

// Visit Details text
'text-white'           // primary
'text-zinc-200'        // content
'text-zinc-400'        // labels/secondary

// Concave corner size
16px (default)
```
