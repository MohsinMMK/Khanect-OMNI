# 01 Color and Theme

Use this folder when the task touches tokens, surface colors, semantic status colors, runtime themes, or data visualization colors.

## Current Design System

**Configuration:** `apps/web/components.json`
- Style: `base-nova`
- Base color: `neutral`
- Icon library: `phosphor`
- Font: Outfit
- Radius: `small` (0.25rem)

## Primary Decisions

- The system is grayscale-first with emerald primary accents. Visual hierarchy comes from value, spacing, typography, and emphasis before hue.
- Use semantic tokens, not direct hex values, in component code.
- Red (`--destructive`) is reserved for destructive or clinically urgent states.
- Runtime theme variants (slate/warm/cool/sage/rose) shift the palette, but component semantics stay stable.
- Charts use `--chart-1` through `--chart-5` CSS variables for consistent theming.

## Core Tokens

| Token | Light Value | Dark Value | Use |
| --- | --- | --- | --- |
| `--background` | `oklch(1 0 0)` / `#fafafa` | `oklch(0.145 0 0)` | Page background |
| `--foreground` | `oklch(0.145 0 0)` / `#18181b` | `oklch(0.985 0 0)` | Primary text |
| `--card` | `oklch(1 0 0)` / `rgba(255,255,255,0.58)` | `oklch(0.205 0 0)` | Card surfaces |
| `--card-foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` | Card text |
| `--border` | `oklch(0.922 0 0)` / `rgba(24,24,27,0.1)` | `oklch(1 0 0 / 10%)` | Borders and dividers |
| `--muted` | `oklch(0.97 0 0)` / `#f4f4f5` | `oklch(0.269 0 0)` | Secondary surfaces |
| `--muted-foreground` | `oklch(0.556 0 0)` / `#71717a` | `oklch(0.708 0 0)` | Secondary text |
| `--primary` | `oklch(0.51 0.16 163)` | `oklch(0.765 0.177 163.22)` | Primary actions |
| `--primary-foreground` | `oklch(0.985 0 0)` | `oklch(0.216 0.045 163.25)` | On-primary text |
| `--destructive` | `oklch(0.58 0.22 27)` / `#ef4444` | `oklch(0.704 0.191 22.216)` | Destructive states |
| `--ring` | `oklch(0.51 0.16 163)` | `oklch(0.51 0.16 163)` | Focus rings |

## Chart Colors

| Token | Light Value | Use |
| --- | --- | --- |
| `--chart-1` | `oklch(0.765 0.177 163.22)` / `#18181b` | Primary data |
| `--chart-2` | `oklch(0.696 0.17 162.48)` / `#52525b` | Secondary data |
| `--chart-3` | `oklch(0.596 0.145 163.22)` / `#71717a` | Tertiary data |
| `--chart-4` | `oklch(0.508 0.118 165.61)` / `#64748b` | Quaternary data |
| `--chart-5` | `oklch(0.432 0.095 166.91)` / `#a1a1aa` | Quinary data |

## Sidebar Tokens

| Token | Light Value | Dark Value | Use |
| --- | --- | --- | --- |
| `--sidebar` | `oklch(0.985 0 0)` / `rgba(255,255,255,0.48)` | `oklch(0.205 0 0)` | Sidebar background |
| `--sidebar-foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` | Sidebar text |
| `--sidebar-accent` | `oklch(0.97 0 0)` / `rgba(244,244,245,0.54)` | `oklch(0.269 0 0)` | Active/hover items |
| `--sidebar-border` | `oklch(0.922 0 0)` / `rgba(24,24,27,0.1)` | `oklch(1 0 0 / 10%)` | Sidebar borders |

## Legacy Accent Tokens

> **Note:** These are being phased out in favor of semantic tokens. New code should use semantic colors.

| Token | Value | Status |
| --- | --- | --- |
| `--cream` | `#f4f4f5` | Legacy - use `--muted` |
| `--cream-dark` | `#e4e4e7` | Legacy - use `--muted` |
| `--accent-yellow` | `#e4e4e7` | Legacy |
| `--accent-pink` | `#64748b` | Legacy |
| `--accent-sage` | `#a1a1aa` | Legacy |
| `--accent-green` | `#d4d4d8` | Legacy |
| `--text-primary` | `#18181b` | Legacy - use `--foreground` |
| `--text-muted` | `#71717a` | Legacy - use `--muted-foreground` |

## Runtime Color Themes

Five theme variants available via `useColorTheme` hook:

| Theme | Background | Sidebar | Accent | Primary |
| --- | --- | --- | --- | --- |
| `slate` | `#fafafa` | White/transparent | `#64748b` | `#18181b` |
| `warm` | `#fafaf9` | Warm white | `#78716c` | `#292524` |
| `cool` | `#f8fafc` | Cool white | `#64748b` | `#1e293b` |
| `sage` | `#f8faf8` | Sage white | `#6b7d72` | `#1f3127` |
| `rose` | `#faf8f9` | Rose white | `#8a6a78` | `#332028` |

**Runtime wiring:**
- Storage key: `app-color-theme`
- DOM attribute: `data-color-theme`
- Event: `color-theme-changed`
- Default theme: `slate`
- Hook: `src/features/settings/hooks/useColorTheme.ts`

## Semantic Color Rules

| Concern | Rule |
| --- | --- |
| Destructive color | Reserve red for destructive and clinically urgent states |
| Positive trends | Green (`text-emerald-500`) allowed in analytics for positive direction |
| Priority state | Use semantic border or tokenized emphasis, not arbitrary fills |
| Charts | Use `--chart-*` CSS variables; only add hue for real category meaning |
| Navigation shell | Use sidebar tokens, not ad hoc dark grays |
| Text contrast | WCAG AA minimum; prefer AAA for critical information |

## Hard Rules

- Keep text contrast at WCAG AA minimum. Prefer AAA for critical information.
- Do not place normal-size red text on white backgrounds.
- Use dark surfaces with light text for persistent navigation regions when the spec calls for it.
- Preserve semantic token names across theme variants.
- Priority colors may exist for patient state, but the baseline UI should not depend on multiple bright hues.

## Common Checks

- [ ] If a component uses a hex code directly, it is probably wrong.
- [ ] If red is being used for a neutral action, it is wrong.
- [ ] If chart colors are introduced, confirm they represent data meaning, not decoration.
- [ ] If a new theme needs new component classes, the token contract is wrong.

## Open This Next

- Screen-specific color usage:
  - [left-sidebar.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/left-sidebar.md)
  - [right-sidebar.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/right-sidebar.md)
  - [patient-detail-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/patient-detail-page.md)
  - [statistics-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/statistics-page.md)
  - [settings-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/settings-page.md)
