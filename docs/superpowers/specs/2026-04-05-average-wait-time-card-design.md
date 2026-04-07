# Average Wait Time Card — Design Spec

## Context

The admin dashboard (`_authenticated._admin.dashboard.lazy.tsx`) has four content cards in a 3-column grid. Cards 1 (Department Occupancy) and 2 (Inpatient Overview) are implemented. Card 3 is a placeholder. This spec defines Card 3 as an **Average Wait Time** chart — a smooth area chart showing wait times across days of the week, with a time-period filter.

The design matches a provided reference image: coral/ember area chart, day-of-week x-axis, tooltip pill showing duration, "Last Week" dropdown filter, and minimal chrome (no y-axis, no grid lines).

## Component

**File:** `apps/web-vite/app/components/dashboard/AverageWaitTimeCard.tsx`

### Exported Types

```ts
export type TimePeriod = "this-week" | "last-week" | "last-month";

export interface AverageWaitTimeDatum {
  label: string;   // "M", "T", "W", etc. or "Wk1", "Wk2" for monthly
  minutes: number; // always stored in minutes
}

export interface AverageWaitTimeCardProps {
  data: Record<TimePeriod, AverageWaitTimeDatum[]>;
}
```

### Chart Implementation

- **Library:** Recharts `AreaChart` wrapped in shadcn `ChartContainer` (from `@khanect/ui`)
- **Curve:** `<Area type="natural" />` for smooth interpolation
- **Fill:** SVG `<linearGradient>` from ember color at ~30% opacity (top) to transparent (bottom)
- **Stroke:** Solid ember color, ~2px
- **X-Axis:** Day labels (M T W T F S S) or week labels (Wk1-Wk4); tick line hidden, axis line hidden
- **Y-Axis:** Hidden (clean look per reference)
- **Grid:** None (matches reference)
- **Dot:** No dots on the line; active dot on hover only

### Tooltip

- Uses shadcn `ChartTooltip` with a custom content renderer
- **Adaptive unit display:**
  - Below 60 minutes: `"{value} Min"` (e.g. "45 Min")
  - 60 minutes or above: `"{value} Hour"` (e.g. "8 Hour", "2.5 Hour")
- Styled as a rounded pill with ember background and white text (matching reference)
- Dashed vertical cursor line on hover

### Header

- **Title:** "Avg. Wait Time"
- **Filter:** shadcn `<Select>` dropdown with three options:
  - "This Week"
  - "Last Week" (default)
  - "Last Month"
- Dropdown trigger uses ember accent color with a small caret/triangle indicator
- Component manages selected period via `useState<TimePeriod>("last-week")`
- Selecting a period indexes into the `data` record prop to swap the displayed dataset

### Color Scheme

- **Ember palette** following shadcn chart patterns — warm orange around `hsl(24, 90%, 55%)`
- Defined via `ChartConfig` for theme integration:
  ```ts
  const chartConfig = {
    waitTime: {
      label: "Wait Time",
      color: "hsl(24, 90%, 55%)", // ember
    },
  } satisfies ChartConfig;
  ```

### Card Styling

Matches existing dashboard card pattern:
```
border-transparent ring-0 bg-background/80 shadow-[0_0_24px_rgba(15,23,42,0.08)] backdrop-blur-sm
```

Card fills available height (`h-full`), chart area uses `flex-1 min-h-0` to fill remaining space.

## Mock Data

Defined in the dashboard route file alongside `PATIENT_DATA` and `DEPARTMENT_OCCUPANCY`:

```ts
const WAIT_TIME_DATA: Record<TimePeriod, AverageWaitTimeDatum[]> = {
  "this-week": [
    { label: "M", minutes: 180 },
    { label: "T", minutes: 240 },
    { label: "W", minutes: 300 },
  ],
  "last-week": [
    { label: "M", minutes: 120 },
    { label: "T", minutes: 180 },
    { label: "W", minutes: 480 },
    { label: "Th", minutes: 360 },
    { label: "F", minutes: 240 },
    { label: "S", minutes: 300 },
    { label: "S", minutes: 150 },
  ],
  "last-month": [
    { label: "Wk1", minutes: 210 },
    { label: "Wk2", minutes: 300 },
    { label: "Wk3", minutes: 270 },
    { label: "Wk4", minutes: 360 },
  ],
};
```

## Dashboard Integration

In `_authenticated._admin.dashboard.lazy.tsx`, replace the Card 3 placeholder (lines 77-84) with:

```tsx
<AverageWaitTimeCard data={WAIT_TIME_DATA} />
```

Import `AverageWaitTimeCard`, `AverageWaitTimeDatum`, and `TimePeriod` from the new component file.

## Files to Modify

| File | Change |
|------|--------|
| `apps/web-vite/app/components/dashboard/AverageWaitTimeCard.tsx` | **New** — component |
| `apps/web-vite/app/components/dashboard/AverageWaitTimeCard.test.tsx` | **New** — tests |
| `apps/web-vite/app/routes/_authenticated._admin.dashboard.lazy.tsx` | Add import, mock data, replace Card 3 placeholder |

## Testing

- Unit test renders with mock data without crashing
- Test that all three time periods render (switching datasets)
- Test adaptive tooltip formatting: minutes < 60 show "Min", >= 60 show "Hour"
- Run: `pnpm --filter @khanect/web-vite exec vitest run`

## Verification

```bash
pnpm --filter @khanect/web-vite run lint
pnpm --filter @khanect/web-vite run typecheck
pnpm --filter @khanect/web-vite exec vitest run
pnpm --filter @khanect/web-vite run build
```
