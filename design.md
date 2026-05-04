---
version: "alpha"
name: "Khanect OMNI Healthcare SaaS"
description: "A calm, accessible, healthcare-safe design system for multi-tenant hospital management software. Tokens are normative; prose explains intent and usage."
colors:
  primary: "#0f766e"
  primary-active: "#115e59"
  primary-subtle: "#ccfbf1"
  primary-muted: "#f0fdfa"

  canvas: "#f7f7f4"
  canvas-soft: "#fafaf7"
  surface-card: "#ffffff"
  surface-strong: "#e6e5e0"
  surface-raised: "#ffffff"

  hairline: "#e6e5e0"
  hairline-soft: "#efeee8"
  hairline-strong: "#cfcdc4"

  ink: "#26251e"
  body: "#5a5852"
  body-strong: "#26251e"
  muted: "#6f6b62"
  muted-soft: "#a09c92"
  on-primary: "#ffffff"
  on-ink: "#f7f7f4"

  success: "#166534"
  success-subtle: "#dcfce7"
  error: "#b91c1c"
  error-subtle: "#fee2e2"
  warning: "#92400e"
  warning-subtle: "#fef3c7"
  info: "#1d4ed8"
  info-subtle: "#dbeafe"

  critical: "#991b1b"
  critical-subtle: "#fee2e2"
  urgent: "#c2410c"
  urgent-subtle: "#ffedd5"
  abnormal: "#a16207"
  abnormal-subtle: "#fef9c3"
  normal: "#15803d"
  normal-subtle: "#dcfce7"
  allergy: "#be123c"
  allergy-subtle: "#ffe4e6"
  isolation: "#6d28d9"
  isolation-subtle: "#ede9fe"

  data-teal: "#2a9d8f"
  data-sky: "#2563eb"
  data-lavender: "#7c3aed"
  data-rose: "#e11d48"
  data-amber: "#b45309"

typography:
  display-xl:
    fontFamily: "Inter"
    fontSize: "48px"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  display-lg:
    fontFamily: "Inter"
    fontSize: "36px"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  display-md:
    fontFamily: "Inter"
    fontSize: "26px"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: "-0.0125em"
  display-sm:
    fontFamily: "Inter"
    fontSize: "22px"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "-0.005em"
  title-lg:
    fontFamily: "Inter"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.4
  title-md:
    fontFamily: "Inter"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.4
  title-sm:
    fontFamily: "Inter"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.4
  body-lg:
    fontFamily: "Inter"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.5
  body-md:
    fontFamily: "Inter"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "Inter"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  body-xs:
    fontFamily: "Inter"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Inter"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.04em"
  caption:
    fontFamily: "Inter"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.4
  code:
    fontFamily: "JetBrains Mono"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  button:
    fontFamily: "Inter"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1
  nav-link:
    fontFamily: "Inter"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.4

rounded:
  none: "0px"
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  pill: "9999px"
  full: "9999px"

spacing:
  xxs: "4px"
  xs: "8px"
  sm: "12px"
  base: "16px"
  md: "20px"
  lg: "24px"
  xl: "32px"
  xxl: "48px"
  section: "80px"
  sidebar-expanded: "240px"
  sidebar-collapsed: "64px"
  right-panel: "480px"
  content-max: "1280px"

components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "10px 18px"
  button-primary-hover:
    backgroundColor: "{colors.primary-active}"
    textColor: "{colors.on-primary}"
  button-secondary:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "10px 18px"
  button-danger:
    backgroundColor: "{colors.error}"
    textColor: "#ffffff"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "10px 18px"
  card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  card-compact:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "{spacing.base}"
  input:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    height: "44px"
    padding: "12px 16px"
  table-row:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.body}"
    typography: "{typography.body-sm}"
    padding: "12px 16px"
  badge-success:
    backgroundColor: "{colors.success}"
    textColor: "#ffffff"
    typography: "{typography.title-sm}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
  badge-warning:
    backgroundColor: "{colors.warning}"
    textColor: "#ffffff"
    typography: "{typography.title-sm}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
  badge-error:
    backgroundColor: "{colors.error}"
    textColor: "#ffffff"
    typography: "{typography.title-sm}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
  badge-critical:
    backgroundColor: "{colors.critical}"
    textColor: "#ffffff"
    typography: "{typography.title-sm}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
  patient-banner:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "{spacing.base}"
  allergy-alert:
    backgroundColor: "{colors.allergy}"
    textColor: "#ffffff"
    typography: "{typography.title-sm}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  critical-alert:
    backgroundColor: "{colors.critical}"
    textColor: "#ffffff"
    typography: "{typography.title-sm}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
---

# Khanect OMNI Design System

> A calm, healthcare-safe SaaS design language for hospital management. Reference this document every time you add a component, style, or pattern. The YAML front matter is Google `DESIGN.md` compatible and is the normative source for tokens; the prose explains how and why to use them.

---

## Overview

**Warm clinical calm. Teal action. Clear severity. Hairline depth. PHI-safe precision.**

Khanect OMNI should feel like a modern hospital control surface: precise enough for clinicians, calm enough for stressful workflows, and restrained enough for long-duration operations. Every surface should feel like a clean medical chart — breathable, trustworthy, and easy to scan.

**Key characteristics:**

- Warm cream page floor (`canvas` — `#f7f7f4`), never a stark white app shell.
- Warm near-black ink (`ink` — `#26251e`), not pure black.
- Healthcare-safe primary action color: teal (`primary` — `#0f766e`). Orange is reserved for warning/urgent semantics, not primary CTAs.
- Clinical severity is explicit: critical, urgent, abnormal, normal, allergy, isolation.
- Display weight stays at 400. Headlines should feel editorial and calm, never loud.
- Hairline-only depth. No decorative shadows. 1px borders carry elevation.
- 4px base spacing unit with 16px default internal rhythm.
- 8px radius for CTAs and inputs, 12px for cards and panels.
- Status must never rely on color alone. Use label text, iconography, shape, and accessible names.

---

## Colors

Always reference tokens — never inline hex values in components. The palette is intentionally restrained: warm neutral surfaces, teal for primary action, and high-contrast clinical statuses.

### Brand & Action

| Token | Hex | Usage |
|---|---:|---|
| `colors.primary` | `#0f766e` | Primary buttons, active navigation, confirmed intent |
| `colors.primary-active` | `#115e59` | Pressed/hover state on primary actions |
| `colors.primary-subtle` | `#ccfbf1` | Selected rows, active tabs, subtle primary emphasis |
| `colors.primary-muted` | `#f0fdfa` | Gentle background for low-emphasis teal surfaces |

### Surfaces

| Token | Hex | Usage |
|---|---:|---|
| `colors.canvas` | `#f7f7f4` | Page background. Warm cream floor |
| `colors.canvas-soft` | `#fafaf7` | Subtle section bands, sidebar background |
| `colors.surface-card` | `#ffffff` | Cards, modals, popovers, tables |
| `colors.surface-strong` | `#e6e5e0` | Tags, disabled backgrounds, neutral badges |
| `colors.surface-raised` | `#ffffff` | Raised panels on cream canvas |

### Hairlines

| Token | Hex | Usage |
|---|---:|---|
| `colors.hairline` | `#e6e5e0` | Default 1px dividers and card borders |
| `colors.hairline-soft` | `#efeee8` | Subtle separators and table row dividers |
| `colors.hairline-strong` | `#cfcdc4` | Focus-adjacent outlines, active panel borders |

### Text

| Token | Hex | Usage |
|---|---:|---|
| `colors.ink` | `#26251e` | Headlines, emphasized text, primary labels |
| `colors.body` | `#5a5852` | Default body text and descriptions |
| `colors.body-strong` | `#26251e` | Bold body emphasis |
| `colors.muted` | `#6f6b62` | Secondary labels, timestamps, metadata |
| `colors.muted-soft` | `#a09c92` | Disabled text and non-critical hints |
| `colors.on-primary` | `#ffffff` | Text on primary-colored backgrounds |
| `colors.on-ink` | `#f7f7f4` | Text on dark/ink backgrounds |

### Generic Status

| Token | Hex | Usage |
|---|---:|---|
| `colors.success` | `#166534` | Saved, confirmed, healthy state |
| `colors.success-subtle` | `#dcfce7` | Success tint backgrounds |
| `colors.error` | `#b91c1c` | Validation errors, failed actions, destructive states |
| `colors.error-subtle` | `#fee2e2` | Error tint backgrounds |
| `colors.warning` | `#92400e` | Requires attention, pending risk, caution |
| `colors.warning-subtle` | `#fef3c7` | Warning tint backgrounds |
| `colors.info` | `#1d4ed8` | Informational, in-progress, neutral system state |
| `colors.info-subtle` | `#dbeafe` | Info tint backgrounds |

### Clinical Severity

Use these for patient-facing clinical state and operational safety. Pair every color with a text label and icon.

| Token | Hex | Usage |
|---|---:|---|
| `colors.critical` | `#991b1b` | Critical patient risk, emergency escalation, stat orders |
| `colors.critical-subtle` | `#fee2e2` | Critical alert backgrounds |
| `colors.urgent` | `#c2410c` | Time-sensitive but not critical alerts |
| `colors.urgent-subtle` | `#ffedd5` | Urgent tint backgrounds |
| `colors.abnormal` | `#a16207` | Abnormal lab/vital values needing review |
| `colors.abnormal-subtle` | `#fef9c3` | Abnormal result backgrounds |
| `colors.normal` | `#15803d` | Normal lab/vital values |
| `colors.normal-subtle` | `#dcfce7` | Normal result backgrounds |
| `colors.allergy` | `#be123c` | Allergy and contraindication alerts |
| `colors.allergy-subtle` | `#ffe4e6` | Allergy alert backgrounds |
| `colors.isolation` | `#6d28d9` | Isolation/infection-control indicator |
| `colors.isolation-subtle` | `#ede9fe` | Isolation tint backgrounds |

### Data Visualization

| Token | Hex | Usage |
|---|---:|---|
| `colors.data-teal` | `#2a9d8f` | First data series, scheduled/active |
| `colors.data-sky` | `#2563eb` | Second data series, in-progress |
| `colors.data-lavender` | `#7c3aed` | Third data series, completed |
| `colors.data-rose` | `#e11d48` | Fourth data series, cancelled/overdue |
| `colors.data-amber` | `#b45309` | Fifth data series, pending/waiting |

---

## Typography

Typography should be calm, precise, and legible across dense clinical workflows.

### Font Family

- **Sans-serif:** `Inter` (weights 400, 500, 600). Fallback: `system-ui, -apple-system, sans-serif`.
- **Monospace:** `JetBrains Mono` (weight 400). Use for patient IDs, encounter IDs, timestamps, medical codes, lab reference ranges, and technical identifiers.

### Type Scale

| Token | Size | Weight | Line Height | Letter Spacing | Usage |
|---|---:|---:|---:|---:|---|
| `typography.display-xl` | 48px | 400 | 1.1 | -0.03em | Dashboard empty states, welcome headers |
| `typography.display-lg` | 36px | 400 | 1.2 | -0.02em | Page titles, modal headers |
| `typography.display-md` | 26px | 400 | 1.25 | -0.0125em | Section headings |
| `typography.display-sm` | 22px | 400 | 1.3 | -0.005em | Card group titles, panel headers |
| `typography.title-lg` | 18px | 600 | 1.4 | 0 | Component titles, patient names |
| `typography.title-md` | 16px | 600 | 1.4 | 0 | List labels, table headers |
| `typography.title-sm` | 14px | 600 | 1.4 | 0 | Small labels, badge text |
| `typography.body-lg` | 18px | 400 | 1.5 | 0 | Large body and descriptions |
| `typography.body-md` | 16px | 400 | 1.5 | 0 | Default body text |
| `typography.body-sm` | 14px | 400 | 1.5 | 0 | Table cells and metadata |
| `typography.body-xs` | 13px | 400 | 1.4 | 0 | Captions and fine print |
| `typography.label` | 12px | 600 | 1.4 | 0.04em | Form labels, uppercase section headers |
| `typography.caption` | 12px | 400 | 1.4 | 0 | Timestamps, secondary metadata |
| `typography.code` | 13px | 400 | 1.5 | 0 | IDs, codes, timestamps, file paths |
| `typography.button` | 14px | 500 | 1.0 | 0 | Button labels |
| `typography.nav-link` | 14px | 500 | 1.4 | 0 | Navigation links |

### Principles

- Display weight stays at 400. Never bold page titles or hero headings.
- Negative letter-spacing is allowed only on display text.
- Use monospace for clinical identifiers and structured data.
- Use uppercase + wide tracking for labels only.
- Default clinical table text should never drop below 14px.

---

## Layout

The layout supports a multi-tenant SaaS shell, dense hospital operations, and mobile/tablet fallbacks.

### Spacing Scale

| Token | Value | Usage |
|---|---:|---|
| `spacing.xxs` | 4px | Tight internal padding, icon gaps |
| `spacing.xs` | 8px | Inline gaps, compact rows |
| `spacing.sm` | 12px | Button padding, small card padding |
| `spacing.base` | 16px | Standard card padding, form field gaps |
| `spacing.md` | 20px | Medium gaps, dialog padding |
| `spacing.lg` | 24px | Large card padding, section internal spacing |
| `spacing.xl` | 32px | Section gaps, modal padding |
| `spacing.xxl` | 48px | Major section breaks |
| `spacing.section` | 80px | Full page section vertical rhythm |

### Density Modes

- **Comfortable default:** 16px base padding, 24px card padding, 16px table cell padding.
- **Compact clinical:** 12px card padding, 8–12px table cell padding, 40px minimum row height for data-heavy views.
- **Emergency / critical panels:** keep density comfortable; do not compress critical actions or alert copy.

### Container & Shell

- Max content width: `1280px`.
- Sidebar expanded: `240px`.
- Sidebar collapsed: `64px`.
- Right panel / drawer: `480px`.
- Content padding: 24px–32px desktop, 16px mobile.
- Dashboard grids: 12-column desktop, stacked mobile.
- Data tables: full-width with horizontal scroll on mobile; use card view when comprehension would improve.

### Z-Index Scale

| Layer | Z-Index | Usage |
|---|---:|---|
| Base | 0 | Page content |
| Sticky header | 10 | Sticky table headers, sticky nav |
| Dropdown / Popover | 50 | Select menus, tooltips |
| Modal / Sheet | 100 | Dialogs, slide-out panels |
| Overlay / Backdrop | 150 | Modal backdrops |
| Toast / Notification | 200 | Toast notifications |

### Responsive Behavior

| Breakpoint | Width | Key Changes |
|---|---:|---|
| Mobile | < 640px | Single column, sidebar drawer, horizontally scrolling tables, cards stack |
| Tablet | 640–1024px | 2-column grids, sidebar may collapse to icons, modals may become full-screen |
| Desktop | 1024–1280px | Full shell layout, 3–4 column grids, expanded sidebar |
| Wide | > 1280px | Max-width content with generous whitespace |

### Touch Targets

- Minimum: 40px × 40px.
- Recommended for healthcare workflows: 44px × 44px.
- Buttons: 40px height minimum.
- Nav items: 40px height minimum.
- Table rows: 48px comfortable, 40px compact.

---

## Elevation & Depth

**No decorative drop shadows.** Depth comes from:

1. Surface contrast: white cards on warm cream canvas.
2. 1px hairline borders.
3. Subtle background shifts: `canvas` → `canvas-soft` → `surface-card`.
4. Clear focus outlines for keyboard and assistive workflows.

| Level | Background | Border | Usage |
|---|---|---|---|
| Floor | `colors.canvas` | none | Page background |
| Band | `colors.canvas-soft` | none | Alternating sections, sidebar |
| Card | `colors.surface-card` | 1px `colors.hairline` | Cards, modals, tables |
| Input | `colors.surface-card` | 1px `colors.hairline-strong` | Form fields |
| Active | `colors.surface-card` | 1px `colors.hairline-strong` | Selected rows, active panels |

**Focus ring:** use a 2px outline in `colors.primary` with 2px offset. For destructive or critical workflows, retain primary focus styling and use alert styling on the component itself; do not make focus red.

---

## Shapes

Rounded corners should signal modern software without feeling playful.

| Token | Value | Usage |
|---|---:|---|
| `rounded.none` | 0px | Tables, data grids |
| `rounded.xs` | 4px | Inline tags, tiny badges |
| `rounded.sm` | 6px | Compact list rows |
| `rounded.md` | 8px | Default buttons, inputs, small cards |
| `rounded.lg` | 12px | Cards, panels, modals |
| `rounded.xl` | 16px | Large feature cards, empty states |
| `rounded.pill` | 9999px | Status badges, filters, tags |
| `rounded.full` | 9999px | Avatars, circular indicators |

Do not mix arbitrary radius values. Use the scale above.

---

## Components

### Button

**`button-primary`**

- Background: `colors.primary`.
- Text: `colors.on-primary`.
- Font: `typography.button`.
- Padding: 10px 18px.
- Height: 40px.
- Radius: `rounded.md`.
- Hover/pressed: `colors.primary-active`.
- Use for the single most important action per view.

**`button-secondary`**

- Background: `colors.surface-card`.
- Text: `colors.ink`.
- Border: 1px solid `colors.hairline-strong`.
- Same size as primary.

**`button-ghost`**

- Transparent background.
- Text: `colors.ink`.
- Hover: `colors.canvas-soft`.
- No border.

**`button-danger`**

- Background: `colors.error`.
- Text: white.
- Use for destructive actions: delete, remove, permanently cancel.
- Requires confirmation when PHI, billing, care-plan, or audit-impacting data changes.

### Card

**`card`**

- Background: `colors.surface-card`.
- Border: 1px solid `colors.hairline`.
- Radius: `rounded.lg`.
- Padding: `spacing.lg`.
- No shadow.

**`card-compact`**

- Padding: `spacing.base`.
- Same border and radius.
- Use for dense operations dashboards.

**`card-flat`**

- Background: `colors.canvas-soft`.
- Border: none.
- Use for nested grouping inside another card.

### Form Inputs

**`input`**

- Background: `colors.surface-card`.
- Border: 1px solid `colors.hairline-strong`.
- Text: `colors.ink`.
- Font: `typography.body-md`.
- Padding: 12px 16px.
- Height: 44px.
- Radius: `rounded.md`.
- Placeholder: `colors.muted`.
- Focus: border `colors.primary`, outline 2px `colors.primary` at 2px offset.
- Disabled: background `colors.canvas-soft`, text `colors.muted-soft`.
- Error: border `colors.error`, background `colors.error-subtle`, visible error text.

**Healthcare form rules:**

- Use explicit labels for every field. Placeholder-only labels are banned.
- Required fields must include text, not only an asterisk.
- Patient identifiers, visit IDs, and medical codes use `typography.code`.
- High-risk changes require review/confirmation states.

### Table

**`table`**

- Full width, no decorative outer border unless inside a card.
- Header row: `colors.canvas-soft`, `colors.ink`, `typography.title-sm`.
- Header padding: 12px 16px.
- Row padding: 12px 16px.
- Row border-bottom: 1px solid `colors.hairline-soft`.
- Row hover: `colors.canvas-soft`.
- Selected row: `colors.primary-subtle` with 3px left border in `colors.primary`.
- Empty state: centered `typography.body-md` in `colors.muted`, 48px vertical padding.
- Sticky header: z-index 10, background `colors.surface-card`.

**Clinical table rules:**

- Abnormal, critical, and allergy states must include text labels and icons.
- Numeric clinical data must show units and reference ranges when applicable.
- Sort/filter state must be visible and keyboard accessible.
- Do not truncate patient names, critical labels, medication names, or dosages without a reveal affordance.

### Badge / Status

**`badge`**

- Font: `typography.title-sm`.
- Padding: 4px 10px.
- Radius: `rounded.pill`.
- Include visible text. Icons are optional but recommended for clinical severity.

**Generic variants:** success, warning, error, info, outline.

**Clinical variants:**

- `critical`: `colors.critical`, white text.
- `urgent`: `colors.urgent`, white text.
- `abnormal`: `colors.abnormal`, white text or ink on `abnormal-subtle` for dense tables.
- `normal`: `colors.normal`, white text or ink on `normal-subtle`.
- `allergy`: `colors.allergy`, white text.
- `isolation`: `colors.isolation`, white text.

Never use color alone to communicate status.

### Navigation

**`top-nav`**

- Background: `colors.canvas`.
- Height: 64px.
- Border-bottom: 1px solid `colors.hairline`.
- Left: logo/app name.
- Center: primary nav links.
- Right: tenant/hospital context, notifications, help, user avatar.
- Active link: text `colors.primary`, bottom border 2px `colors.primary`.

**`sidebar`**

- Background: `colors.canvas-soft`.
- Width: 240px expanded / 64px collapsed.
- Border-right: 1px solid `colors.hairline`.
- Nav item height: 40px.
- Nav item padding: 8px 12px.
- Nav item radius: `rounded.md`.
- Active: background `colors.primary-subtle`, text `colors.primary`.
- Hover: background `colors.canvas`.
- Icon size: 20px.
- Label: `typography.nav-link`.

### Modal / Sheet / Dialog

**`modal`**

- Overlay: `rgba(38, 37, 30, 0.15)`.
- Modal card: `card` styling.
- Padding: `spacing.xl`.
- Default max-width: 480px; large: 640px.
- Close button: top-right ghost button with accessible label.

**`sheet`**

- Slides in from right.
- Width: 480px default, 640px large.
- Background: `colors.surface-card`.
- Border-left: 1px solid `colors.hairline`.
- Header: sticky with bottom border.
- No border-radius when flush to viewport edge.

### Toast / Notification

- Background: `colors.surface-card`.
- Border: 1px solid `colors.hairline`.
- Radius: `rounded.lg`.
- Padding: 16px 20px.
- No shadow.
- Auto-dismiss non-critical messages after 5000ms.
- Critical and destructive confirmations must not auto-dismiss.
- Do not include PHI in toast titles unless the user is already in a patient-scoped context and it is necessary for safety.

### Healthcare Components

**`patient-banner`**

- Persistent context header inside patient-scoped screens.
- Shows patient name, age/sex when appropriate, patient/encounter ID in monospace, active location/ward, and care context.
- Clearly marks tenant/hospital context when switching is possible.
- Must not be hidden behind hover-only UI.

**`allergy-alert`**

- Use `colors.allergy` or `colors.allergy-subtle` depending on severity and density.
- Always include the word “Allergy” and the substance/reaction when available.
- Must be visible above medication ordering, prescribing, and care-plan workflows.

**`critical-alert`**

- Use `colors.critical` for emergency/critical escalation.
- Must include icon, title, concise explanation, timestamp, and owner/action where applicable.
- Do not auto-dismiss.

**`vitals-card`**

- Show value, unit, timestamp, trend, and reference/target range when applicable.
- Normal/abnormal/critical states use clinical severity tokens.
- Do not use sparkline-only communication; pair trends with labels.

**`lab-result-row`**

- Show test name, value, unit, reference range, collected time, resulted time, and status.
- Abnormal/critical values must be text-labeled and screen-reader accessible.

**`medication-row`**

- Show drug name, dose, route, frequency, timing, status, and prescribing clinician where applicable.
- Allergy/contraindication conflicts must be visually prominent and interruptive.

**`audit-trail-item`**

- Use compact card/list row style.
- Show actor, action, timestamp, affected entity, and safe summary.
- Use monospace for IDs.

**`tenant-hospital-switcher`**

- Must clearly show current hospital/tenant.
- Switching tenant/hospital should be explicit and auditable.
- Do not rely on logo/color alone to communicate tenant context.

### Progress / Loading

- Spinner sizes: 16px, 24px, 32px.
- Progress bars: 4px thin, 8px default.
- Skeletons: subtle warm shimmer using `canvas-soft` and `surface-card`.
- Loading states for patient data must avoid exposing stale PHI as if current; show last-updated time when stale data is displayed.

### Animation

| Token | Value | Usage |
|---|---:|---|
| `duration.instant` | 0ms | `prefers-reduced-motion` |
| `duration.fast` | 100ms | Hover and color changes |
| `duration.normal` | 200ms | Dropdowns, tooltips, opacity |
| `duration.slow` | 300ms | Modals, sheets, page transitions |
| `duration.slower` | 400ms | Drawer/sidebar transitions |

Respect `prefers-reduced-motion`. Clinical alerts should not use playful bounce. Pulsing indicators are allowed only for active urgent/critical state and must be subtle.

---

## Do's and Don'ts

### Do

- Use Google `DESIGN.md` YAML front matter as the machine-readable token source.
- Use `colors.canvas` as the page floor.
- Use teal primary for primary actions; reserve orange/amber for warning and urgent states.
- Keep display weight at 400.
- Use hairline borders for elevation and separation.
- Use JetBrains Mono for patient IDs, encounter IDs, timestamps, medical codes, and reference ranges.
- Use explicit clinical severity labels: Critical, Urgent, Abnormal, Normal, Allergy, Isolation.
- Pair clinical status color with label text, icon, and accessible name.
- Use semantic CSS variables/Tailwind tokens instead of inline values.
- Respect tenant isolation in UI context: hospital/tenant context must be visible where it affects data.
- Keep PHI out of telemetry labels, logs, URLs, and generic toasts.
- Maintain WCAG 2.1 AA contrast minimums: 4.5:1 normal text, 3:1 non-text UI indicators.
- Respect `prefers-reduced-motion`.

### Don't

- Do not use orange as the default primary CTA color.
- Do not use color alone for clinical state.
- Do not add decorative drop shadows.
- Do not use pure black (`#000000`) for text or pure white as the page floor.
- Do not bold display headlines.
- Do not use arbitrary font sizes, spacing, or radius values outside this scale.
- Do not truncate critical patient information without a visible reveal affordance.
- Do not auto-dismiss critical alerts, allergy warnings, or destructive confirmations.
- Do not place PHI in URLs, analytics events, logs, or error details.
- Do not bypass or hide tenant/hospital context in multi-tenant screens.

---

## Tailwind / shadcn Mapping

When building with `@khanect/ui` and Tailwind, map tokens to semantic CSS variables. Use barrel imports from `@khanect/ui` unless tree-shaking requires sub-path imports.

```css
:root {
  --background: #f7f7f4;        /* canvas */
  --foreground: #26251e;        /* ink */
  --card: #ffffff;              /* surface-card */
  --card-foreground: #26251e;
  --popover: #ffffff;
  --popover-foreground: #26251e;
  --primary: #0f766e;
  --primary-foreground: #ffffff;
  --secondary: #fafaf7;         /* canvas-soft */
  --secondary-foreground: #26251e;
  --muted: #f7f7f4;
  --muted-foreground: #6f6b62;
  --accent: #fafaf7;
  --accent-foreground: #26251e;
  --destructive: #b91c1c;
  --destructive-foreground: #ffffff;
  --border: #e6e5e0;
  --input: #cfcdc4;
  --ring: #0f766e;
  --radius: 0.5rem;
}
```

### Token quick reference

When adding a component, ask:

1. **Surface?** `canvas` / `canvas-soft` / `surface-card` / `surface-strong`.
2. **Text?** `ink` / `body` / `muted` / `muted-soft` / `on-primary`.
3. **Action?** `primary` / `secondary` / `ghost` / `danger`.
4. **Clinical state?** `critical` / `urgent` / `abnormal` / `normal` / `allergy` / `isolation`.
5. **Generic status?** `success` / `error` / `warning` / `info`.
6. **Spacing?** multiples of 4px.
7. **Radius?** 0, 4, 6, 8, 12, 16, pill.
8. **Typography?** display / title / body / label / caption / code.
9. **Privacy?** Is any PHI visible, logged, copied, or emitted outside the current tenant context?
