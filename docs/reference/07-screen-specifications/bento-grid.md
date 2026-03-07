# Bento Grid Specification
Last Updated: 2026-02-26


> **Last Updated:** February 2026

## Objective

- Define the dashboard bento grid architecture, layout, component contracts, rendering logic, styling rules, and validation checklist.
- Keep scope strictly to the bento section on `/dashboard`.

## Scope

- In scope:
  - `StatsBentoCards` composition layer
  - bento subcomponents (`DevicesDonutCard`, `DonutRing`, `BentoMediaCard`, `types`)
  - responsive layout behavior (mobile/tablet/desktop)
  - visual/token conventions for this section
- Out of scope:
  - backend/API data wiring
  - shell/routing/auth changes
  - redesign of non-bento dashboard sections

## Integration

### Route Placement

- File: `src/app/(dashboard)/dashboard/page.tsx`
- Render order:
  1. `GreetingHeader`
  2. `StatsBentoCards`
  3. Patient List + Visit Details unified card

### Runtime Chain

- `DashboardPage` -> `StatsBentoCards`
- `StatsBentoCards` -> `DevicesDonutCard` + `BentoMediaCard` instances
- `DevicesDonutCard` -> `DonutRing`

## File Map

### `src/features/dashboard/components/StatsBentoCards.tsx`

- Purpose: orchestration/composition.
- Contains static dataset/constants and card placement.
- No reusable rendering primitives should live here.

### `src/features/dashboard/components/bento/types.ts`

- Purpose: shared bento typings.
- Exports:
  - `DeviceKey`
  - `DonutSegment`
  - `DeviceSlice`
  - `BentoStat`

### `src/features/dashboard/components/bento/DonutRing.tsx`

- Purpose: reusable SVG donut renderer.
- Responsibilities:
  - geometry math (radius/circumference)
  - segment dash calculation
  - gap handling and start-angle rotation

### `src/features/dashboard/components/bento/DevicesDonutCard.tsx`

- Purpose: card shell for Devices widget.
- Responsibilities:
  - title/subtitle/badge
  - center metric and label
  - device legend rows
  - composing `DonutRing`

### `src/features/dashboard/components/bento/BentoMediaCard.tsx`

- Purpose: shared shell for non-donut cards.
- Responsibilities:
  - header + badge
  - top stat blocks
  - media container slot
  - glass card style and hover behavior

## Layout Spec

### Grid Container

- Class baseline:
  - `grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[290px]`
- Behavior:
  - Mobile (`<768`): 1-column stack
  - Tablet (`>=768 <1024`): 2 columns
  - Desktop (`>=1024`): 12-column asymmetric bento

### Card Placement

1. Devices (Card 1)

- `lg:col-span-4`
- Position: top-left

2. Visits Summary (Card 2)

- `lg:col-span-4`
- Position: top-middle

3. Condition Mix (Card 3, tall)

- `md:col-span-2 lg:col-span-4 lg:row-span-2`
- Position: right side, two rows tall

4. Sessions (Card 4, wide)

- `md:col-span-2 lg:col-span-8`
- Position: bottom-left wide card

## Content Spec

### Card 1: Devices

- Header:
  - Title: `Devices`
  - Subtitle: `Traffic distribution by device type`
  - Badge: `Last Month`
- Center:
  - Value: `1735`
  - Label: `Clicks`
- Legend:
  - Monitor: 1341, 76.1%
  - Laptop: 217, 13.4%
  - Mobile: 124, 6.2%
  - Tablet: 53, 3.4%
- Color mapping:
  - Monitor: `var(--chart-1)`
  - Laptop: `var(--chart-2)`
  - Mobile: `var(--chart-4)`
  - Tablet: `var(--destructive)`

### Card 2: Visits Summary

- Title: `Visits Summary`
- Description: `Consultation duration and flow trend.`
- Badge: `Today`
- Stats:
  - Avg: 24m
  - Min: 15m
  - Max: 1h 30m
- Media:
  - Inline SVG area+line chart style
  - Marker dots
  - Time labels: 10:30, 11:15, 12:00, 13:30

### Card 3: Condition Mix

- Title: `Condition Mix`
- Description: `Current census grouped by patient acuity.`
- Badge: `Live`
- Stats:
  - Stable: 14
  - Fair: 5
  - Critical: 1
- Media:
  - Progress rows with configured widths
  - Critical row uses `bg-destructive`
  - Footer message:
    - `Updated 2 minutes ago`
    - `No acute alerts in the last hour.`

### Card 4: Sessions

- Title: `Sessions`
- Description: `Interaction channel mix and activity intensity.`
- Badge: `This Week`
- Stats:
  - In Clinic: 3h 45m
  - Video: 2h 00m
  - Chat: 0h 24m
- Media:
  - Left side: progress bars by channel
  - Right side: 7-column vertical mini bars
  - Axis labels: M, W, F, Su

## Donut Rendering Spec

### API

- `segments: DonutSegment[]`
- Optional props:
  - `size` default `170`
  - `strokeWidth` default `18`
  - `gap` default `4`
  - `startAngle` default `-90`
  - `trackColor` default `var(--background)`
  - `trackOpacity` default `0.14`

### Geometry Rules

- `center = size / 2`
- `radius = (size - strokeWidth) / 2`
- `circumference = 2 * PI * radius`
- `total = sum(values)`

### Segment Rules

- `safeGap` clamps effective gap length.
- `drawableCircumference = circumference - (safeGap * segmentCount)`
- For each segment:
  - `segmentLength = (value / total) * drawableCircumference`
  - `dashArray = "${segmentLength} ${circumference - segmentLength}"`
  - `dashOffset = -(consumedLength + index * safeGap)`
- Each segment:
  - stroked `<circle>`
  - `strokeLinecap="round"`
  - rotated by `startAngle`

## Styling Rules

### Glass Card Shell (Current)

- Surface:
  - `bg-card text-foreground`
- Border:
  - `border border-border`
- Shape:
  - `rounded-3xl`
- Elevation:
  - `shadow-elevated`
  - hover: `-translate-y-0.5 border-border/80 shadow-xl`

### Decorative Layers

- Two blur orbs per card for depth:
  - Top-right: `bg-foreground/5 blur-3xl` (52×52, offset -right-20 -top-20)
  - Bottom-left: `bg-muted blur-3xl` (52×52, offset -bottom-20 -left-16)
- Group hover: top-right orb transitions to `opacity-90`

### Stat Block Styling

- Container: `rounded-xl border border-border bg-muted/30 px-3 py-2 backdrop-blur-[2px]`
- Value: `text-sm font-semibold tracking-tight text-foreground`
- Label: `text-[11px] uppercase tracking-wide text-muted-foreground`

### Badge Styling

- `rounded-full border border-border bg-muted/50 px-3 py-1 text-[11px] font-medium text-foreground/75 backdrop-blur-sm`

### Media Container

- `rounded-[1.1rem] border border-border bg-muted/20 p-4 backdrop-blur-[2px]`

### Token Rules

- Prefer semantic tokens and CSS variables:
  - `--background`, `--foreground`, `--destructive`, `--chart-*`
  - `bg-card`, `bg-muted`, `border-border`, `text-foreground`, `text-muted-foreground`
- Do not hardcode random hex colors for primary surfaces/text.

## Data Contracts

```ts
export type DeviceKey = "monitor" | "laptop" | "mobile" | "tablet";

export interface DonutSegment {
  key: string;
  label: string;
  value: number;
  percent: number;
  color: string;
}

export interface DeviceSlice extends DonutSegment {
  key: DeviceKey;
}

export interface BentoStat {
  label: string;
  value: string;
}
```

## Implementation Rules

- Keep `StatsBentoCards` as composition-only.
- Keep donut math inside `DonutRing`.
- Keep card shell logic in reusable components (`DevicesDonutCard` / `BentoMediaCard`).
- Avoid coupling bento components to tenant/profile context.
- Keep dashboard call site unchanged.

## Acceptance Criteria

- 4-card asymmetric layout matches spec across breakpoints.
- Devices donut renders correct segments, total, and legend values.
- Non-donut cards share consistent glass card visual language and spacing.
- No runtime/type errors from bento implementation.
- Sections below bento remain behaviorally unchanged.

## Validation Checklist

### Build

- Run: `pnpm nx run web:build`
- Must pass TypeScript and route generation.

### Manual QA

1. Mobile:

- Verify stack order and min-height behavior.
- Ensure no clipping/overflow in legends and stat blocks.

2. Tablet:

- Verify two-column arrangement and card ordering.
- Ensure tall/wide cards place correctly.

3. Desktop:

- Verify `4/4/4` top arrangement.
- Verify right card spans two rows.
- Verify bottom-left card spans 8 columns.

4. Regression:

- Confirm patient list + visit detail section is unchanged.
- Confirm spacing around bento and adjacent sections is stable.

