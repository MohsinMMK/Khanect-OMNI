# Khanect OMNI Design System

> A warm, calm SaaS design language for hospital management. Reference this document every time you add a component, style, or pattern.

---

## Philosophy

**Warm cream canvas. Warm ink. One accent. Hairline depth. Editorial calm.**

The system believes in quiet confidence over visual noise. Every surface should feel like a clean medical chart — precise, breathable, trustworthy. No drop shadows. No bold bombast. Weight 400 display with negative tracking. Code surfaces in monospace. One primary action color, used sparingly.

**Key Characteristics:**
- Warm cream page floor (`canvas` — #f7f7f4), never pure white
- Warm near-black ink (`ink` — #26251e), not pure black
- Single CTA color: `primary` (#f54e00). Used scarcely — only for primary actions
- Display weight stays at 400. Magazine-editorial voice
- Hairline-only depth. No shadows. 1px borders carry all elevation
- 4px base spacing unit. 80px section rhythm
- 8px radius for CTAs and inputs, 12px for cards

---

## Colors

Always reference tokens — never inline hex values.

### Brand & Accent
| Token | Hex | Usage |
|-------|-----|-------|
| `colors.primary` | #f54e00 | Primary buttons, active nav, key actions |
| `colors.primary-active` | #d04200 | Press/hover state on primary |
| `colors.primary-subtle` | #fff3ed | Light tint backgrounds for primary emphasis |

### Surfaces
| Token | Hex | Usage |
|-------|-----|-------|
| `colors.canvas` | #f7f7f4 | Page background. Warm cream floor |
| `colors.canvas-soft` | #fafaf7 | Subtle section bands, sidebar background |
| `colors.surface-card` | #ffffff | Card surfaces, modals, popovers |
| `colors.surface-strong` | #e6e5e0 | Tags, badges, disabled inputs |
| `colors.surface-raised` | #ffffff | Same as surface-card. White floats on cream |

### Hairlines (Borders)
| Token | Hex | Usage |
|-------|-----|-------|
| `colors.hairline` | #e6e5e0 | Default 1px dividers, card borders |
| `colors.hairline-soft` | #efeee8 | Subtle separators, table row dividers |
| `colors.hairline-strong` | #cfcdc4 | Focus rings, active panel outlines |

### Text
| Token | Hex | Usage |
|-------|-----|-------|
| `colors.ink` | #26251e | Headlines, emphasized text, primary labels |
| `colors.body` | #5a5852 | Default body text, descriptions |
| `colors.body-strong` | #26251e | Same as ink. Bold body emphasis |
| `colors.muted` | #807d72 | Secondary labels, placeholders, timestamps |
| `colors.muted-soft` | #a09c92 | Disabled text, metadata, hints |
| `colors.on-primary` | #ffffff | Text on primary-colored backgrounds |
| `colors.on-ink` | #f7f7f4 | Text on dark/ink backgrounds |

### Status (Semantic)
| Token | Hex | Usage |
|-------|-----|-------|
| `colors.success` | #1f8a65 | Confirmed appointments, healthy vitals, saved |
| `colors.success-subtle` | #e8f5f0 | Success tint backgrounds |
| `colors.error` | #cf2d56 | Validation errors, critical alerts, deleted |
| `colors.error-subtle` | #fdedf1 | Error tint backgrounds |
| `colors.warning` | #c08532 | Pending, requires attention, warnings |
| `colors.warning-subtle` | #fdf5e8 | Warning tint backgrounds |
| `colors.info` | #3b6ea5 | Informational, in-progress, neutral status |
| `colors.info-subtle` | #eef4fb | Info tint backgrounds |

### Data Visualization (Charts, Timelines)
| Token | Hex | Usage |
|-------|-----|-------|
| `colors.data-teal` | #2a9d8f | First data series, scheduled |
| `colors.data-sky` | #5b8cff | Second data series, in-progress |
| `colors.data-lavender` | #9b8ec7 | Third data series, completed |
| `colors.data-rose` | #d66d7a | Fourth data series, cancelled/overdue |
| `colors.data-amber` | #daa520 | Fifth data series, pending/waiting |

---

## Typography

### Font Family
- **Sans-serif:** `Inter` (weight 400, 500, 600). Fallback: `system-ui, -apple-system, sans-serif`
- **Monospace:** `JetBrains Mono` (weight 400). For code, IDs, timestamps, medical codes

### Type Scale

| Token | Size | Weight | Line Height | Letter Spacing | Usage |
|-------|------|--------|-------------|----------------|-------|
| `typography.display-xl` | 48px | 400 | 1.1 | -1.44px | Dashboard empty states, welcome headers |
| `typography.display-lg` | 36px | 400 | 1.2 | -0.72px | Page titles, modal headers |
| `typography.display-md` | 26px | 400 | 1.25 | -0.325px | Section headings |
| `typography.display-sm` | 22px | 400 | 1.3 | -0.11px | Card group titles, panel headers |
| `typography.title-lg` | 18px | 600 | 1.4 | 0 | Component titles, patient name |
| `typography.title-md` | 16px | 600 | 1.4 | 0 | List labels, table headers |
| `typography.title-sm` | 14px | 600 | 1.4 | 0 | Small labels, badge text |
| `typography.body-lg` | 18px | 400 | 1.5 | 0 | Large body, descriptions |
| `typography.body-md` | 16px | 400 | 1.5 | 0 | Default body text |
| `typography.body-sm` | 14px | 400 | 1.5 | 0 | Table cells, metadata |
| `typography.body-xs` | 13px | 400 | 1.4 | 0 | Captions, fine print |
| `typography.label` | 12px | 600 | 1.4 | 0.48px | Form labels, uppercase section headers |
| `typography.caption` | 12px | 400 | 1.4 | 0 | Timestamps, secondary metadata |
| `typography.code` | 13px | 400 | 1.5 | 0 | Monospace: IDs, codes, file paths |
| `typography.button` | 14px | 500 | 1.0 | 0 | Button labels |
| `typography.nav-link` | 14px | 500 | 1.4 | 0 | Navigation links |

### Principles
- **Display weight stays at 400.** Never bold headlines. Magazine voice.
- **Negative letter-spacing on display only.** Never on body text.
- **Monospace for data.** Patient IDs, appointment codes, timestamps, file names.
- **Uppercase + wide tracking for labels only.** 12px, 600 weight, 0.48px tracking.

---

## Spacing

### Base Unit: 4px

| Token | Value | Usage |
|-------|-------|-------|
| `spacing.xxs` | 4px | Tight internal padding, icon gaps |
| `spacing.xs` | 8px | Inline element gaps, compact rows |
| `spacing.sm` | 12px | Button padding, small card padding |
| `spacing.base` | 16px | Card padding, form field gaps, standard gap |
| `spacing.md` | 20px | Medium gaps, dialog padding |
| `spacing.lg` | 24px | Large card padding, section internal spacing |
| `spacing.xl` | 32px | Section gaps, modal padding |
| `spacing.xxl` | 48px | Major section breaks |
| `spacing.section` | 80px | Full page section vertical padding |

### Density Modes
- **Comfortable (default):** 16px base padding, 24px card padding, 16px table cell padding
- **Compact:** 12px card padding, 12px table cell padding, 8px row gaps — for data-heavy views

---

## Layout

### Container
- Max content width: 1280px
- Sidebar (expanded): 240px
- Sidebar (collapsed): 64px
- Right panel / drawer: 480px
- Content padding: 24px–32px

### Grid
- Dashboard grids: 12-column
- Card grids: 1-up mobile, 2-up tablet, 3–4-up desktop
- Data tables: full-width, responsive horizontal scroll on mobile

### Z-Index Scale
| Layer | Z-Index | Usage |
|-------|---------|-------|
| Base | 0 | Page content |
| Sticky header | 10 | Sticky table headers, sticky nav |
| Dropdown / Popover | 50 | Select menus, tooltips |
| Modal / Sheet | 100 | Dialogs, slide-out panels |
| Toast / Notification | 200 | Toast notifications |
| Overlay / Backdrop | 150 | Modal backdrops |

---

## Elevation & Depth

**No drop shadows.** Depth comes from:
1. Surface contrast (white card on cream canvas)
2. 1px hairline borders
3. Subtle background shifts (canvas → canvas-soft)

| Level | Background | Border | Usage |
|-------|-----------|--------|-------|
| Floor | `canvas` #f7f7f4 | none | Page background |
| Band | `canvas-soft` #fafaf7 | none | Alternating sections, sidebar |
| Card | `surface-card` #ffffff | 1px `hairline` | Cards, modals, tables |
| Input | `surface-card` #ffffff | 1px `hairline-strong` | Form fields, focus state |
| Active | `surface-card` #ffffff | 1px `hairline-strong` | Selected rows, active panels |

---

## Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `rounded.none` | 0px | Tables, data grids |
| `rounded.xs` | 4px | Inline tags, small badges |
| `rounded.sm` | 6px | Compact list rows |
| `rounded.md` | 8px | **Default.** Buttons, inputs, small cards |
| `rounded.lg` | 12px | Cards, panels, modals |
| `rounded.xl` | 16px | Large feature cards, empty states |
| `rounded.pill` | 9999px | Status badges, filters, tags |
| `rounded.full` | 9999px | Avatars, circular indicators |

---

## Shadows

**Shadows are banned.** Use these substitutes:
- **Card lift:** `border: 1px solid colors.hairline` + `background: colors.surface-card`
- **Focus ring:** `outline: 2px solid colors.primary` + `outline-offset: 2px`
- **Dropdown separation:** `border: 1px solid colors.hairline` + `background: colors.surface-card`
- **Modal separation:** `border: 1px solid colors.hairline-strong` + full-screen `rgba(38, 37, 30, 0.15)` backdrop

---

## Animation

### Durations
| Token | Value | Usage |
|-------|-------|-------|
| `duration.instant` | 0ms | No animation (prefers-reduced-motion) |
| `duration.fast` | 100ms | Hover states, color changes |
| `duration.normal` | 200ms | Dropdowns, tooltips, opacity |
| `duration.slow` | 300ms | Modals, sheets, page transitions |
| `duration.slower` | 400ms | Drawers, sidebar expand/collapse |

### Easing
| Token | Value | Usage |
|-------|-------|-------|
| `ease.default` | ease-in-out | Most transitions |
| `ease.out` | cubic-bezier(0.16, 1, 0.3, 1) | Entering elements (modal open) |
| `ease.in` | cubic-bezier(0.7, 0, 0.84, 0) | Exiting elements |
| `ease.spring` | cubic-bezier(0.34, 1.56, 0.64, 1) | Playful bounces (toggle switches) |

---

## Component Patterns

### Button

**`button-primary`**
- Background: `colors.primary` #f54e00
- Text: `colors.on-primary` white
- Font: `typography.button` (14px / 500)
- Padding: 10px 18px
- Height: 40px
- Radius: `rounded.md` (8px)
- Hover: darken 10% or `colors.primary-active`
- Disabled: opacity 0.5, cursor not-allowed

**`button-secondary`**
- Background: `colors.surface-card` white
- Text: `colors.ink`
- Border: 1px solid `colors.hairline-strong`
- Same sizing as primary

**`button-ghost`**
- Background: transparent
- Text: `colors.ink`
- Hover: `colors.canvas-soft` background
- No border

**`button-danger`**
- Background: `colors.error` #cf2d56
- Text: white
- Use for destructive actions: delete, remove, cancel permanent

**`button-link`**
- Background: transparent
- Text: `colors.primary`
- No padding, inline with text
- Hover: underline

### Card

**`card`**
- Background: `colors.surface-card` white
- Border: 1px solid `colors.hairline`
- Radius: `rounded.lg` (12px)
- Padding: `spacing.lg` (24px)
- No shadow

**`card-compact`**
- Padding: `spacing.base` (16px)
- Same border and radius

**`card-flat`**
- Background: `colors.canvas-soft`
- Border: none
- For nested grouping inside another card

### Form Inputs

**`input`**
- Background: `colors.surface-card` white
- Border: 1px solid `colors.hairline-strong`
- Text: `colors.ink`
- Font: `typography.body-md` (16px)
- Padding: 12px 16px
- Height: 44px
- Radius: `rounded.md` (8px)
- Placeholder: `colors.muted`
- Focus: border `colors.primary`, outline 2px `colors.primary-subtle`
- Disabled: background `colors.canvas-soft`, text `colors.muted-soft`
- Error: border `colors.error`, background `colors.error-subtle`

**`textarea`**
- Same as input
- Min-height: 100px
- Resize: vertical only

**`select`**
- Same sizing as input
- Dropdown chevron icon on right
- Dropdown panel: `card` styling

**`checkbox / radio`**
- Size: 16px × 16px
- Border: 1px solid `colors.hairline-strong`
- Checked: background `colors.primary`, border `colors.primary`, white checkmark
- Radius: `rounded.sm` (4px) for checkbox, `rounded.full` for radio

**`switch / toggle`**
- Track: 40px × 24px, radius pill
- Off: background `colors.hairline-strong`
- On: background `colors.primary`
- Thumb: 20px circle, white, shadow-none
- Transition: `duration.fast`

**`label`**
- Font: `typography.label` (12px / 600 / 0.48px tracking)
- Text: `colors.ink`
- Margin-bottom: `spacing.xs` (8px)
- Uppercase

**`hint / error-text`**
- Font: `typography.caption` (12px)
- Hint: `colors.muted`
- Error: `colors.error`
- Margin-top: `spacing.xxs` (4px)

### Table

**`table`**
- Full width, no outer border
- Header row: background `colors.canvas-soft`, text `colors.ink`, font `typography.title-sm`
- Header padding: 12px 16px
- Row padding: 12px 16px
- Row border-bottom: 1px solid `colors.hairline-soft`
- Row hover: background `colors.canvas-soft`
- Selected row: background `colors.primary-subtle`, border-left: 3px solid `colors.primary`
- Empty state: centered `typography.body-md` in `colors.muted`, vertical padding 48px
- Sticky header: `z-index: 10`, background `colors.surface-card`

**`table-compact`**
- Header padding: 8px 12px
- Row padding: 8px 12px
- Font: `typography.body-sm`

### Badge / Status

**`badge`**
- Font: `typography.title-sm` (12px / 600)
- Padding: 4px 10px
- Radius: `rounded.pill`
- Variants:
  - `default`: bg `colors.surface-strong`, text `colors.ink`
  - `primary`: bg `colors.primary`, text white
  - `success`: bg `colors.success`, text white
  - `warning`: bg `colors.warning`, text white
  - `error`: bg `colors.error`, text white
  - `info`: bg `colors.info`, text white
  - `outline`: bg transparent, border 1px currentColor

**`status-dot`**
- Size: 8px circle
- Colors match badge variants
- Optional pulse animation for `warning` and `info`

### Navigation

**`top-nav`**
- Background: `colors.canvas`
- Height: 64px
- Border-bottom: 1px solid `colors.hairline`
- Left: logo / app name
- Center: primary nav links (`typography.nav-link`)
- Right: user avatar, notifications, help
- Active link: text `colors.primary`, bottom border 2px `colors.primary`

**`sidebar`**
- Background: `colors.canvas-soft`
- Width: 240px expanded / 64px collapsed
- Border-right: 1px solid `colors.hairline`
- Nav item height: 40px
- Nav item padding: 8px 12px
- Nav item radius: `rounded.md`
- Active: background `colors.primary-subtle`, text `colors.primary`
- Hover: background `colors.canvas`
- Icon size: 20px
- Label: `typography.nav-link`
- Collapsed: icons only, centered

**`sidebar-group`**
- Group label: `typography.label`, `colors.muted`, uppercase
- Padding: `spacing.base` horizontal, `spacing.xs` vertical

### Modal / Sheet / Dialog

**`modal`**
- Background overlay: `rgba(38, 37, 30, 0.15)`
- Modal card: `card` styling (white, 12px radius, 1px hairline)
- Padding: `spacing.xl` (32px)
- Max-width: 480px (default), 640px (large)
- Animation: fade in overlay `duration.normal`, scale modal from 0.96 → 1 `duration.slow` `ease.out`
- Close button: top-right, ghost button, × icon

**`sheet`**
- Slides in from right
- Width: 480px (default), 640px (large)
- Background: `colors.surface-card`
- Border-left: 1px solid `colors.hairline`
- No border-radius (flush to edge)
- Header: sticky, bottom border `colors.hairline`
- Animation: slide from right `duration.slow` `ease.out`

**`drawer`**
- Same as sheet but can slide from left or bottom
- Bottom drawer: max-height 80vh, radius `rounded.lg` on top corners only

### Toast / Notification

**`toast`**
- Background: `colors.surface-card`
- Border: 1px solid `colors.hairline`
- Radius: `rounded.lg` (12px)
- Padding: 16px 20px
- Shadow: none (use border)
- Position: top-right or bottom-right, stacked with 8px gap
- Auto-dismiss: 5000ms
- Types:
  - `success`: left border 4px `colors.success`
  - `error`: left border 4px `colors.error`
  - `warning`: left border 4px `colors.warning`
  - `info`: left border 4px `colors.info`

### Empty State

**`empty-state`**
- Centered, max-width 400px
- Icon: 48px, `colors.muted`
- Title: `typography.display-sm`, `colors.ink`
- Description: `typography.body-md`, `colors.muted`
- Action: `button-primary` or `button-secondary`
- Padding: `spacing.xxl` (48px) vertical

### Avatar

**`avatar`**
- Sizes: 24px (xs), 32px (sm), 40px (md), 48px (lg), 64px (xl)
- Radius: `rounded.full`
- Fallback: initials in `colors.on-primary` on `colors.ink` background
- Border: 2px solid `colors.surface-card` (for stacked avatars)

### Divider

**`divider`**
- Height: 1px
- Color: `colors.hairline`
- Margin: `spacing.base` vertical

**`divider-with-label`**
- Same line with centered text
- Text: `typography.caption`, `colors.muted`

### Tooltip

**`tooltip`**
- Background: `colors.ink`
- Text: `colors.on-ink` (cream)
- Font: `typography.body-xs`
- Padding: 6px 10px
- Radius: `rounded.sm` (6px)
- Arrow: 4px, same background
- No shadow, no border

### Progress / Loading

**`spinner`**
- Size: 16px (sm), 24px (md), 32px (lg)
- Color: `colors.primary` (default), `colors.muted` (subtle)
- Stroke width: 2px
- Animation: rotate 1s linear infinite

**`progress-bar`**
- Height: 4px (thin), 8px (default)
- Background track: `colors.canvas-soft`
- Fill: `colors.primary`
- Radius: `rounded.pill`

**`skeleton`**
- Background: linear-gradient(90deg, `colors.canvas-soft` 25%, `colors.surface-card` 50%, `colors.canvas-soft` 75%)
- Background-size: 200% 100%
- Animation: shimmer 1.5s infinite
- Radius: `rounded.md`

### Dropdown / Popover / Menu

**`dropdown-menu`**
- Background: `colors.surface-card`
- Border: 1px solid `colors.hairline`
- Radius: `rounded.lg` (12px)
- Padding: 4px
- Item padding: 8px 12px
- Item radius: `rounded.sm` (6px)
- Item hover: background `colors.canvas-soft`
- Item active: background `colors.primary-subtle`, text `colors.primary`
- Separator: 1px `colors.hairline`, margin 4px 0

### Tabs

**`tabs`**
- Background: transparent
- Tab list border-bottom: 1px `colors.hairline`
- Tab padding: 10px 16px
- Tab font: `typography.nav-link`
- Inactive: `colors.muted`
- Active: `colors.ink`, bottom border 2px `colors.primary`
- Tab panel padding-top: `spacing.lg` (24px)

**`tabs-pill`**
- Tab list: background `colors.canvas-soft`, radius `rounded.pill`, padding 4px
- Tab: radius `rounded.pill`
- Active tab: background `colors.surface-card`, shadow-none

### Accordion

**`accordion`**
- Border: 1px `colors.hairline`
- Radius: `rounded.lg`
- Trigger padding: 16px
- Trigger font: `typography.title-md`
- Content padding: 0 16px 16px
- Chevron icon rotates on open

### Pagination

**`pagination`**
- Item size: 36px × 36px
- Font: `typography.body-sm`
- Radius: `rounded.md`
- Default: transparent, `colors.body`
- Hover: `colors.canvas-soft`
- Active: `colors.primary`, white text
- Previous/Next: chevron icons

### Breadcrumb

**`breadcrumb`**
- Font: `typography.body-sm`
- Separator: / or chevron, `colors.muted`
- Active page: `colors.ink`, no link
- Previous pages: `colors.body`, hover `colors.primary`

---

## SaaS-Specific Patterns

### Dashboard Widget / Stat Card

**`stat-card`**
- `card` base
- Label: `typography.label`, `colors.muted`, uppercase
- Value: `typography.display-md`, `colors.ink`
- Change indicator: up/down arrow + percentage
  - Positive: `colors.success`
  - Negative: `colors.error`
  - Neutral: `colors.muted`
- Optional sparkline chart at bottom

### Data Table with Actions

**`data-table`**
- `table` base
- Leftmost column: checkbox for row selection
- Rightmost column: actions menu (⋮ icon, dropdown on click)
- Bulk actions bar: appears when rows selected
  - Background: `colors.primary-subtle`
  - Padding: 12px 16px
  - Border-radius: `rounded.md`
  - Actions: delete, export, change status
- Filter bar above table:
  - Background: `colors.canvas-soft`
  - Padding: 12px 16px
  - Radius: `rounded.md`
  - Search input + filter pills

### Filter Chip / Pill

**`filter-pill`**
- Background: `colors.surface-card`
- Border: 1px `colors.hairline-strong`
- Font: `typography.body-sm`
- Padding: 6px 12px
- Radius: `rounded.pill`
- Active: background `colors.primary-subtle`, border `colors.primary`, text `colors.primary`
- Removable: × icon on right, 14px

### Search

**`search-input`**
- `input` base
- Left icon: magnifying glass, `colors.muted`
- Right: clear button (×) when has value
- Optional: command palette style with `/` shortcut hint

### Command Palette

**`command-palette`**
- Modal overlay
- Input at top: large, 48px height, `typography.body-lg`
- Results list: `dropdown-menu` styling
- Grouped by section with `typography.label` headers
- Keyboard shortcuts shown on right: `badge` style, `colors.surface-strong`

### Calendar / Date Picker

**`calendar`**
- Background: `colors.surface-card`
- Border: 1px `colors.hairline`
- Radius: `rounded.lg`
- Day headers: `typography.label`, `colors.muted`
- Day cells: 40px × 40px, centered
- Today: border 1px `colors.primary`
- Selected: background `colors.primary`, text white
- Other month: `colors.muted-soft`
- Event dots: 4px circles below date, status colors

### Timeline / Activity Feed

**`timeline`**
- Vertical line: 2px, `colors.hairline`
- Node: 12px circle, `colors.surface-card`, border 2px `colors.primary`
- Content: left of line, padding 0 0 24px 24px
- Timestamp: `typography.caption`, `colors.muted`
- Title: `typography.title-sm`
- Description: `typography.body-sm`, `colors.body`

### File Upload / Dropzone

**`dropzone`**
- Border: 2px dashed `colors.hairline-strong`
- Background: `colors.canvas-soft`
- Radius: `rounded.lg`
- Padding: `spacing.xl`
- Icon: upload, 32px, `colors.muted`
- Text: `typography.body-md`, `colors.muted`
- Active (drag over): border `colors.primary`, background `colors.primary-subtle`

---

## Responsive Behavior

### Breakpoints
| Name | Width | Key Changes |
|------|-------|-------------|
| Mobile | < 640px | Single column, sidebar becomes drawer, tables scroll horizontally, cards stack |
| Tablet | 640–1024px | 2-column grids, sidebar collapses to icons, modals go full-screen |
| Desktop | 1024–1280px | Full layout, 3–4 column grids, sidebar expanded |
| Wide | > 1280px | Max-width 1280px centered, generous whitespace |

### Touch Targets
- Minimum: 40px × 40px (WCAG AA)
- Recommended: 44px × 44px (WCAG AAA)
- Buttons: 40px height minimum
- Nav items: 40px height
- Table rows: 48px height (comfortable), 40px (compact)

### Mobile Adaptations
- **Sidebar:** Hidden behind hamburger menu, slides in as drawer
- **Tables:** Horizontal scroll with sticky first column, or card view
- **Modals:** Full-screen with close button top-left
- **Sheets:** Full-width from bottom
- **Font sizes:** Display scales down 20–30%
- **Spacing:** Section padding reduces from 80px to 40px

---

## Do's and Don'ts

### ✅ Do
- Use `colors.canvas` as the page floor — never pure white
- Keep display weight at 400. The calm voice depends on this
- Reserve `colors.primary` (orange) for primary actions only — max 1–2 per view
- Use hairline borders (1px) for all elevation and separation
- Use JetBrains Mono for patient IDs, medical codes, timestamps, file names
- Use uppercase `typography.label` for form labels and section headers
- Use `colors.success-subtle`, `colors.error-subtle`, etc. for tinted backgrounds
- Use 8px radius for buttons and inputs, 12px for cards
- Respect `prefers-reduced-motion` — disable all animations

### ❌ Don't
- Add drop shadows to any element
- Use `colors.primary` for decoration, icons, or non-action text
- Drop display text below weight 400 or add bold (700) to headlines
- Use pure black (#000) or pure white (#fff) backgrounds
- Use timeline pastels from the original Cursor design as system colors
- Add gradients for decoration (only data viz gets gradients)
- Use font sizes outside the type scale
- Mix border-radius values (stick to the scale)
- Use disabled-looking colors for clickable elements

---

## Token Quick Reference

### When adding a new component, ask:
1. **Surface?** → `canvas` / `canvas-soft` / `surface-card` / `surface-strong`
2. **Text?** → `ink` / `body` / `muted` / `muted-soft` / `on-primary`
3. **Action?** → `primary` / `secondary` / `ghost` / `danger` / `link`
4. **Status?** → `success` / `error` / `warning` / `info` + subtle variants
5. **Spacing?** → multiples of 4px: 4, 8, 12, 16, 20, 24, 32, 48, 80
6. **Radius?** → 0, 4, 6, 8, 12, 16, pill
7. **Typography?** → display / title / body / label / caption / code
8. **Animation?** → 100ms / 200ms / 300ms / 400ms + ease values

---

## Mapping to shadcn/ui + Tailwind

When building with `@khanect/ui` and Tailwind:

```css
/* In your CSS variables / Tailwind theme */
:root {
  --background: #f7f7f4;        /* canvas */
  --foreground: #26251e;        /* ink */
  --card: #ffffff;              /* surface-card */
  --card-foreground: #26251e;
  --popover: #ffffff;
  --popover-foreground: #26251e;
  --primary: #f54e00;
  --primary-foreground: #ffffff;
  --secondary: #fafaf7;         /* canvas-soft */
  --secondary-foreground: #26251e;
  --muted: #f7f7f4;
  --muted-foreground: #807d72;
  --accent: #fafaf7;
  --accent-foreground: #26251e;
  --destructive: #cf2d56;
  --destructive-foreground: #ffffff;
  --border: #e6e5e0;            /* hairline */
  --input: #e6e5e0;
  --ring: #f54e00;
  --radius: 0.5rem;             /* 8px */
}
```

```ts
// Tailwind config extensions
fontFamily: {
  sans: ['Inter', 'system-ui', 'sans-serif'],
  mono: ['JetBrains Mono', 'monospace'],
},
fontSize: {
  'display-xl': ['48px', { lineHeight: '1.1', letterSpacing: '-1.44px' }],
  'display-lg': ['36px', { lineHeight: '1.2', letterSpacing: '-0.72px' }],
  'display-md': ['26px', { lineHeight: '1.25', letterSpacing: '-0.325px' }],
  'display-sm': ['22px', { lineHeight: '1.3', letterSpacing: '-0.11px' }],
  'title-lg': ['18px', { lineHeight: '1.4', fontWeight: '600' }],
  'title-md': ['16px', { lineHeight: '1.4', fontWeight: '600' }],
  'title-sm': ['14px', { lineHeight: '1.4', fontWeight: '600' }],
  'body-lg': ['18px', { lineHeight: '1.5' }],
  'body-md': ['16px', { lineHeight: '1.5' }],
  'body-sm': ['14px', { lineHeight: '1.5' }],
  'body-xs': ['13px', { lineHeight: '1.4' }],
  'label': ['12px', { lineHeight: '1.4', letterSpacing: '0.48px', fontWeight: '600' }],
  'caption': ['12px', { lineHeight: '1.4' }],
  'code': ['13px', { lineHeight: '1.5', fontFamily: 'JetBrains Mono' }],
  'button': ['14px', { lineHeight: '1', fontWeight: '500' }],
  'nav-link': ['14px', { lineHeight: '1.4', fontWeight: '500' }],
}
```
