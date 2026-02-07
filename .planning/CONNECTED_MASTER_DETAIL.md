# Connected Master-Detail Card Pattern

> A UI layout where a list (Master) connects visually to a content panel (Detail) via shared background color, creating a seamless tab-like selection effect.

---

## Overview

| Term           | Description                                                      |
| -------------- | ---------------------------------------------------------------- |
| **Master**     | Left column containing selectable items (Patient List)           |
| **Detail**     | Right panel showing selected item's full content (Visit Details) |
| **Connection** | Visual merge using matching `bg-accent-{color}/60` background    |

### Key UX Principle

> _"This list item is not just a button; it IS the context for the panel on the right."_

The visual connection reduces cognitive load by grounding the user in the navigation hierarchy.

---

## Implementation

### Layout Structure

```
┌─────────────────────────────────────────────────────────────────┐
│ Header Row                                                      │
│ ┌───────────────────────┐  ┌─────────────────────────────────┐ │
│ │ Patient's list  Today │  │ Visit details                   │ │
│ └───────────────────────┘  └─────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│ Content (flex row)                                              │
│ ┌───────────────────────┐┌──────────────────────────────────┐  │
│ │ Patient 1             ││                                  │  │
│ ├───────────────────────┤│                                  │  │
│ │ Patient 2 (selected)  ││  Visit Details Panel            │  │
│ │ ████████████████████████  (shared color background)      │  │
│ ├───────────────────────╮│                                  │  │
│ │ Patient 3             ││                                  │  │
│ └───────────────────────┘└──────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### File: `page.tsx` (Dashboard)

```tsx
{
  /* Content Grid - Connected Layout */
}
<div className="flex flex-col lg:flex-row items-stretch">
  {/* Patient List */}
  <div className="relative z-10 flex-1 overflow-visible">
    <PatientList
      onSelectPatient={setSelectedPatient}
      selectedPatientId={selectedPatient?.id}
    />
  </div>

  {/* Visit Details */}
  <div className="flex-1">
    <VisitDetails
      patient={selectedPatient}
      visitTypeColor={selectedPatient ? visitTypeConfig[selectedPatient.visitType]?.selectedBg : undefined}
    />
  </div>
</div>;
```

**Key CSS:**

- `flex flex-row` – No grid gaps that could cause visible lines
- `items-stretch` – Both columns stretch to equal height
- `z-10` on PatientList – Ensures selection can layer properly
- `overflow-visible` – Allows inverted corners to render outside bounds

---

## Color System (Visit Type Based)

Each visit type has its own color scheme:

```tsx
export const visitTypeConfig = {
  'Emergency Visit': {
    iconBg: 'bg-accent-pink',           // Icon circle (100%)
    selectedBg: 'bg-accent-pink/60',    // Selected card & VisitDetails (60%)
    timeBadgeBg: 'bg-accent-pink/60',   // Time badge when not selected (60%)
  },
  'Routine Check-Up': {
    iconBg: 'bg-accent-sky',
    selectedBg: 'bg-accent-sky/60',
    timeBadgeBg: 'bg-accent-sky/60',
  },
  'Video Consultation': {
    iconBg: 'bg-accent-yellow',
    selectedBg: 'bg-accent-yellow/60',
    timeBadgeBg: 'bg-accent-yellow/60',
  },
  'Report': {
    iconBg: 'bg-accent-sage',
    selectedBg: 'bg-accent-sage/60',
    timeBadgeBg: 'bg-accent-sage/60',
  },
}
```

### Color Values

```css
--accent-pink: #F5B8DB;
--accent-sky: #B6CAEB;
--accent-yellow: #F5D867;
--accent-sage: #9AAB63;
--cream-dark: #EDE9E0;

/* 60% opacity variants */
bg-accent-pink/60  →  rgba(245, 184, 219, 0.6)
bg-accent-sky/60   →  rgba(182, 202, 235, 0.6)
bg-accent-yellow/60 → rgba(245, 216, 103, 0.6)
bg-accent-sage/60  →  rgba(154, 171, 99, 0.6)
```

---

## Component: PatientList

### Selection Styling

```tsx
className={cn(
  'flex items-center gap-3 p-3 pr-32 cursor-pointer relative',
  'transition-[background-color,margin] duration-150',
  isSelected
    ? `${config.selectedBg} rounded-l-xl rounded-r-none overflow-visible z-10`
    : 'bg-cream-dark hover:bg-cream-dark/80 rounded-xl mr-4 z-0'
)}
```

| State          | Styling                       | Purpose                              |
| -------------- | ----------------------------- | ------------------------------------ |
| **Selected**   | `bg-accent-{color}/60`        | Matches Visit Details background     |
| **Selected**   | `rounded-l-xl rounded-r-none` | Flat right edge to connect           |
| **Selected**   | `overflow-visible z-10`       | Allow inverted corner to show        |
| **Unselected** | `bg-cream-dark`               | Dark cream background                |
| **Unselected** | `mr-4`                        | Gap from edge for visual separation  |
| **Both**       | `pr-32`                       | Right padding for absolute time badge|
| **Transition** | `duration-150`                | Quick color change (not distracting) |

### Icon Circle (Changes on Selection)

```tsx
<div className={cn(
  'h-11 w-11 rounded-full flex items-center justify-center ml-1',
  isSelected ? 'bg-white' : config.iconBg
)}>
  <IconComponent className="h-5 w-5 text-foreground/70" />
</div>
```

| State        | Background    | Purpose                          |
| ------------ | ------------- | -------------------------------- |
| **Selected** | `bg-white`    | White circle on colored card     |
| **Normal**   | `config.iconBg` | Colored circle on cream card   |

### Time Badge (Absolutely Positioned)

```tsx
<div className={cn(
  'px-4 py-2 rounded-full w-[100px] text-center absolute',
  isSelected ? 'bg-white right-8' : `${config.timeBadgeBg} right-4`
)}>
  <span className="text-xs font-semibold text-foreground tracking-wide">
    {patient.time}
  </span>
</div>
```

| State        | Position  | Background          | Purpose                           |
| ------------ | --------- | ------------------- | --------------------------------- |
| **Selected** | `right-8` | `bg-white`          | White pill, compensates for no mr-4 |
| **Normal**   | `right-4` | `config.timeBadgeBg`| Colored pill (60% opacity)        |

**Why different positions?**
- Non-selected cards have `mr-4` (16px margin-right)
- Selected cards have no margin (connect to VisitDetails)
- Time badge uses `right-8` (32px) when selected to stay vertically aligned

---

## Component: VisitDetails

### Container Styling

```tsx
className={`h-full ${visitTypeColor || 'bg-accent-pink/60'} rounded-r-2xl rounded-l-none p-5 space-y-4`}
```

| Class               | Purpose                                                    |
| ------------------- | ---------------------------------------------------------- |
| `${visitTypeColor}` | **Dynamic color** - matches selected patient's visit type  |
| `rounded-r-2xl`     | Rounded right corners                                      |
| `rounded-l-none`    | **Flat left edge** - touches the selected patient card     |

### Patient ID Badge (White Pill)

```tsx
<span className="text-sm text-foreground font-medium bg-white px-4 py-1.5 rounded-full">
  {patient.patientId}
</span>
```

The patient ID is displayed as a white pill button in the header.

### GSAP Animation (Subtle Fade)

```tsx
useEffect(() => {
  if (!patient || prevPatientId.current === patient.id) return;
  prevPatientId.current = patient.id;

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({
      defaults: { ease: "power2.out", duration: 0.25 },
    });

    // Subtle fade for container
    tl.fromTo(
      containerRef.current,
      { opacity: 0.8 },
      { opacity: 1, duration: 0.2 },
    );

    // Fade header
    tl.fromTo(header, { opacity: 0 }, { opacity: 1, duration: 0.2 }, "-=0.15");

    // Fade badges with quick stagger
    tl.fromTo(
      badges,
      { opacity: 0 },
      { opacity: 1, stagger: 0.03, duration: 0.15 },
      "-=0.1",
    );

    // Fade info rows with quick stagger
    tl.fromTo(
      infoRows,
      { opacity: 0 },
      { opacity: 1, stagger: 0.05, duration: 0.2 },
      "-=0.05",
    );
  }, containerRef);

  return () => ctx.revert();
}, [patient]);
```

**Animation Philosophy:**

- **Opacity only** – No scale, no x/y movement
- **Fast durations** – 0.15s–0.25s to avoid distraction
- **Staggered reveal** – Header → Badges → Info rows

---

## Inverted Border-Radius (Liquid Tab Effect)

The inverted corner creates a concave curve below the selected patient, forming a seamless "liquid tab" visual that connects to the VisitDetails panel.

### Visual Target

```
┌──────────────────────┐┌─────────────────────────┐
│ Patient 1            ││                         │
├──────────────────────┤│                         │
│ Patient 2 (SELECTED)  │  Visit Details          │
│ ██████████████████████│  (shared color bg)      │
├──────────────────────╮│                         │
│ Patient 3            ││                         │
└──────────────────────┘└─────────────────────────┘

╮ = Inverted bottom-right corner (cream cutout below selected)
```

### Component: InvertedCorner

**File:** `src/components/dashboard/InvertedCorner.tsx`

The inverted corner uses a **cream-colored element with border-radius** to create a "cutout" effect that reveals the selected card color beneath.

```tsx
export function InvertedCorner({
  position,
  size = 16,
  color = 'bg-accent-pink/60',
  className
}: InvertedCornerProps) {
  const isTop = position === 'top-right'

  return (
    <div
      className={cn(
        'absolute right-0 pointer-events-none hidden lg:block',
        isTop ? 'top-0 -translate-y-full' : 'bottom-0 translate-y-full',
        className
      )}
      style={{ width: size, height: size }}
    >
      <div
        className="bg-cream"
        style={{
          width: size,
          height: size,
          borderRadius: isTop
            ? `0 0 0 ${size}px`   // bottom-left rounded for top corner
            : `${size}px 0 0 0`,  // top-left rounded for bottom corner
        }}
      />
    </div>
  )
}
```

### Color Map (for box-shadow fallback)

```tsx
const colorMap: Record<string, string> = {
  'bg-accent-pink/60': 'rgba(245, 184, 219, 0.6)',
  'bg-accent-sky/60': 'rgba(182, 202, 235, 0.6)',
  'bg-accent-yellow/60': 'rgba(245, 216, 103, 0.6)',
  'bg-accent-sage/60': 'rgba(154, 171, 99, 0.6)',
}
```

### Integration in PatientList

```tsx
{/* Only bottom-right corner on selected item */}
{isSelected && (
  <InvertedCorner position="bottom-right" color={config.selectedBg} />
)}
```

### Props

| Prop       | Type                              | Default              | Description                  |
| ---------- | --------------------------------- | -------------------- | ---------------------------- |
| `position` | `'top-right' \| 'bottom-right'`   | -                    | Which corner to render       |
| `size`     | `number`                          | `16`                 | Size of the corner in pixels |
| `color`    | `string`                          | `'bg-accent-pink/60'`| Tailwind color class         |
| `className`| `string`                          | -                    | Additional classes           |

### Current Implementation

Only the **bottom-right** inverted corner is rendered on the selected card. The top-right corner was removed for cleaner visual appearance.

---

## Common Pitfalls

### 1. Visible Line Between Panels

**Cause:** Grid gap, border, or background edges not aligning.

**Solution:**

- Use `flex` instead of `grid` to eliminate implicit gaps
- Ensure `rounded-r-none` on PatientList selected card
- Ensure `rounded-l-none` on VisitDetails

### 2. Color Mismatch

**Cause:** VisitDetails using hardcoded color instead of dynamic `visitTypeColor` prop.

**Solution:** Pass `visitTypeColor` from dashboard page:
```tsx
<VisitDetails
  patient={selectedPatient}
  visitTypeColor={selectedPatient ? visitTypeConfig[selectedPatient.visitType]?.selectedBg : undefined}
/>
```

### 3. Time Badge Moving on Selection

**Cause:** `mr-4` margin removed when selected causes layout shift.

**Solution:** Absolutely position time badge with different `right` values:
- `right-4` when not selected (card has `mr-4`)
- `right-8` when selected (compensates for removed margin)

### 4. Distracting Animation on Selection

**Cause:** `transition-all` animates layout properties like margin/padding.

**Solution:** Use `transition-[background-color,margin]` to only animate what's needed.

---

## Responsive Behavior

| Breakpoint   | Layout                                        |
| ------------ | --------------------------------------------- |
| `lg:` and up | Side-by-side (Master-Detail visible together) |
| Below `lg:`  | Stacked (Master above, Detail below)          |

For mobile, consider:

- Full-screen Detail view when patient is selected
- Back button to return to list
- Drawer/Sheet pattern instead of side-by-side

---

## Related Files

| File                                                                                    | Purpose                            |
| --------------------------------------------------------------------------------------- | ---------------------------------- |
| [PatientList.tsx](file:///d:/Khanect%20OMNI/src/components/dashboard/PatientList.tsx)   | Master list with selection styling |
| [VisitDetails.tsx](file:///d:/Khanect%20OMNI/src/components/dashboard/VisitDetails.tsx) | Detail panel with GSAP animation   |
| [InvertedCorner.tsx](file:///d:/Khanect%20OMNI/src/components/dashboard/InvertedCorner.tsx) | Concave corner component       |
| [page.tsx](<file:///d:/Khanect%20OMNI/src/app/(dashboard)/dashboard/page.tsx>)          | Dashboard layout combining both    |

---

## Quick Reference

```tsx
// Selected patient card
`${config.selectedBg} rounded-l-xl rounded-r-none overflow-visible z-10`

// Non-selected patient card
'bg-cream-dark hover:bg-cream-dark/80 rounded-xl mr-4 z-0'

// Visit Details panel
`${visitTypeColor} rounded-r-2xl rounded-l-none`

// Icon circle (selected vs normal)
isSelected ? 'bg-white' : config.iconBg

// Time badge (selected vs normal)
isSelected ? 'bg-white right-8' : `${config.timeBadgeBg} right-4`

// Patient ID badge
'bg-white px-4 py-1.5 rounded-full'

// Transition (not distracting)
'transition-[background-color,margin] duration-150'

// GSAP ease for fade
{ ease: 'power2.out', duration: 0.25 }

// Inverted corner colors (60% opacity)
'rgba(245, 184, 219, 0.6)'  // pink
'rgba(182, 202, 235, 0.6)'  // sky
'rgba(245, 216, 103, 0.6)'  // yellow
'rgba(154, 171, 99, 0.6)'   // sage
```
