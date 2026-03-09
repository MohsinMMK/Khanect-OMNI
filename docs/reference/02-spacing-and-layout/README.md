# 02 Spacing and Layout

Use this folder when the task changes spacing, density, page structure, grids, sidebars, card measurements, or responsive layout.

## Primary Decisions

- Treat `4px` as the atomic increment and `8px` as the default visual rhythm.
- All production spacing values should be divisible by `4px`.
- Use grid for page-level and dashboard structure. Use flex for one-dimensional component layout.
- Density should be content-driven. Hospital workflows need high information density without arbitrary compression.

## Core Scale

| Token | Value | Tailwind | Use |
| --- | --- | --- | --- |
| `1` | `4px` | `p-1`, `gap-1` | Micro step, icon padding |
| `2` | `8px` | `p-2`, `gap-2` | Unit, tight spacing |
| `3` | `12px` | `p-3`, `gap-3` | Compact step |
| `4` | `16px` | `p-4`, `gap-4` | Standard card padding |
| `5` | `20px` | `p-5`, `gap-5` | Dashboard/bento gaps |
| `6` | `24px` | `p-6`, `gap-6` | Section padding |
| `8` | `32px` | `p-8`, `gap-8` | Major section spacing |
| `10` | `40px` | `p-10` | Page section spacing |
| `12` | `48px` | `p-12` | Layout separation |
| `16` | `64px` | `p-16` | Wide page separation |

## Layout Constants

| Concern | Value | Source |
| --- | --- | --- |
| Sidebar width (expanded) | `200px` | Sidebar component |
| Sidebar width (collapsed) | `64px` | Sidebar component |
| RightSidebar width | `384px` (`w-96`) | RightSidebar component |
| Bento/dashboard gap | `20px` (`gap-5`) | StatsBentoCards |
| Stats card height | `290px` (`auto-rows-[290px]`) | Bento grid |
| Minimum touch target | `44px` | WCAG accessibility |
| Desktop page grid | `12-column` | Responsive layouts |
| Layout content gap | `16px` (`--layout-content-gap`) | globals.css |
| TopNav height | `48px` (`--topnav-height`) | globals.css |
| SubNav height | `40px` (`--subnav-height`) | globals.css |

## Component Measurements

### Card Shells

| Card Type | Classes |
| --- | --- |
| Standard card | `bg-card rounded-2xl border border-border p-5` |
| Settings card | `bg-card rounded-2xl border border-border p-6` |
| Bento card | `bg-card rounded-3xl border border-border` |
| Glass card | `bg-card/80 backdrop-blur-xl border border-border` |
| Sidebar item | `h-10` nav items, `40px` height |

### Grid Patterns

```tsx
// Bento grid (12-column asymmetric)
grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[290px]

// Stats cards (responsive)
grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4

// Documents grid
grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3

// Patient detail layout
grid-cols-[320px_1fr] gap-6

// Settings layout
grid-cols-[240px_1fr] gap-6
```

### Responsive Breakpoints

| Breakpoint | Width | Use |
| --- | --- | --- |
| `sm` | `640px` | Mobile landscape |
| `md` | `768px` | Tablet |
| `lg` | `1024px` | Desktop |
| `xl` | `1280px` | Large desktop |
| `2xl` | `1536px` | Extra large |

## Layout Rules

- Use flex for nav rows, button groups, and card internals.
- Use grid for dashboards, screen shells, and calendar structures.
- Keep internal spacing and inter-component spacing distinct.
- If a screen spec locks a measurement, use that number instead of introducing a new one.

## Hard Rules

- Do not introduce arbitrary values like `15px`, `23px`, or `35px`.
- If a screen already has an explicit measurement in its spec, use that measurement.
- Separate internal spacing from inter-component spacing.
- Use whitespace to communicate relationship, not decoration.

## Common Checks

- [ ] If spacing is not divisible by `4`, it is suspect.
- [ ] If a sidebar-related change assumes `272px`, it is stale. The live implementation is `200px`.
- [ ] If a new dashboard card breaks the `20px` gap rhythm, it will look out of place.
- [ ] If layout uses `space-x-*` or `space-y-*`, use `gap-*` with flex instead.

## Layout Components (Single Source of Truth)

### UniversalLayout Component

All persona layouts MUST use the `UniversalLayout` component:

```tsx
// ✅ CORRECT - Uses UniversalLayout
import { UniversalLayout } from '@/components/shared/layout'

export default function MyPage() {
  return (
    <UniversalLayout persona="admin">
      <MyContent />
    </UniversalLayout>
  )
}
```

**Available personas:** `admin` | `provider` | `facilities` | `fulfillment`

### Layout Checklist

When creating or modifying layouts:

- [ ] Uses `UniversalLayout` component (not standalone AppShell)
- [ ] Correct `persona` prop passed
- [ ] No additional padding on page components (handled by layout)
- [ ] Run `pnpm run lint:layout` to verify consistency

### Legacy AppShells (Deprecated)

The following AppShells exist for backward compatibility but should migrate to `UniversalLayout`:
- `AppShell.tsx` 
- `ProviderAppShell.tsx`
- `FacilitiesAppShell.tsx`
- `FulfillmentAppShell.tsx`

**Do not create new AppShells.** Extend `UniversalLayout` instead.

## Layout Constants (16px Standard)

All layouts use **16px (p-4)** as the standard content padding.

| Element | Value | Notes |
|---------|-------|-------|
| Content padding | `16px` (`p-4`) | Enforced by UniversalLayout |
| Layout content gap | `16px` (`--layout-content-gap`) | CSS variable in globals.css |
| Sidebar expanded | `200px` | -- |
| Sidebar collapsed | `64px` | -- |
| RightSidebar width | `384px` (`w-96`) | -- |
| TopNav height | `48px` | -- |
| Bento/dashboard gap | `20px` (`gap-5`) | Between cards |

## Layout Utilities

From `globals.css`:

```css
.app-layout-gap-left { padding-left: var(--layout-content-gap); }
.app-layout-gap-right { padding-right: var(--layout-content-gap); }
.app-layout-gap-x { padding-left: var(--layout-content-gap); padding-right: var(--layout-content-gap); }
```

**Note:** `--layout-content-gap` is `16px` and enforced by `UniversalLayout`.

## Open This Next

- Screen-specific layout measurements:
  - [bento-grid.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/bento-grid.md)
  - [left-sidebar.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/left-sidebar.md)
  - [right-sidebar.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/right-sidebar.md)
  - [schedule-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/schedule-page.md)
  - [connected-master-detail.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/connected-master-detail.md)
  - [patient-detail-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/patient-detail-page.md)
