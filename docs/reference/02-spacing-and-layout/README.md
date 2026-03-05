# 02 Spacing and Layout

Use this folder when the task changes spacing, density, page structure, grids, sidebars, card measurements, or responsive layout.

## Primary Decisions

- Treat `4px` as the atomic increment and `8px` as the default visual rhythm.
- All production spacing values should be divisible by `4px`.
- Use grid for page-level and dashboard structure. Use flex for one-dimensional component layout.
- Density should be content-driven. Hospital workflows need high information density without arbitrary compression.

## Core Scale

| Class or token | Value | Use |
| --- | --- | --- |
| `4px` | micro step | icon padding, tight offsets |
| `8px` | unit | tight spacing, small gaps |
| `12px` | compact step | compact internal spacing |
| `16px` | standard | default card padding |
| `20px` | grid gap | dashboard and bento gaps |
| `24px` | relaxed | section and card padding |
| `32px` | major | page section spacing |
| `48px` | layout | outer margins and strong separation |
| `64px` | page | wide page separation |

## Locked Measurements

- Expanded sidebar width: `200px`
- Collapsed sidebar width: `64px`
- Typical stats-card height: `242px`
- Bento/dashboard gap: `20px`
- Minimum touch target: `44px`
- Desktop page structure: `12-column` grid

## Live Layout Constants

| Concern | Value | Source |
| --- | --- | --- |
| Sidebar width | `200px` | current sidebar components |
| Sidebar collapsed width | `64px` | current sidebar components |
| Sidebar label max width | `200px` | current sidebar components |
| Nav item height | `40px` | current sidebar pattern |
| Stats grid card shell | `p-5`, `rounded-2xl` | statistics screen |
| Settings card shell | `p-6`, `rounded-2xl` | settings screen |
| Patient detail grid | `320px + 1fr` | patient detail screen |

## Layout Rules

- Use flex for nav rows, button groups, and card internals.
- Use grid for dashboards, screen shells, and calendar structures.
- Keep internal spacing and inter-component spacing distinct.
- If a screen spec locks a measurement, use that number instead of introducing a new one.

## Hard Rules

- Do not introduce arbitrary values like `15px`, `23px`, or `35px`.
- If a screen already has an explicit measurement in its spec, use that measurement instead of creating a new one.
- Separate internal spacing from inter-component spacing.
- Use whitespace to communicate relationship, not decoration.

## Common Checks

- If spacing is not divisible by `4`, it is suspect.
- If a sidebar-related change assumes `272px`, it is stale. The live implementation is `200px`.
- If a new dashboard card breaks the `20px` gap rhythm, it will look out of place.

## Open This Next

- Screen-specific layout measurements:
  - [bento-grid.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/bento-grid.md)
  - [left-sidebar.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/left-sidebar.md)
  - [right-sidebar.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/right-sidebar.md)
  - [schedule-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/schedule-page.md)
  - [connected-master-detail.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/connected-master-detail.md)
  - [patient-detail-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/patient-detail-page.md)
