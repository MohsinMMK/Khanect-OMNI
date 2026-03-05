# 01 Color and Theme

Use this folder when the task touches tokens, surface colors, semantic status colors, runtime themes, or data visualization colors.

## Primary Decisions

- The system is grayscale-first. Visual hierarchy should come from value, spacing, typography, and emphasis before hue.
- Use semantic tokens, not direct hex values, in component code.
- Red is reserved for destructive or clinically urgent states. Do not use red as a default action or decorative accent.
- Runtime theme variants may shift the palette, but component semantics stay stable. Components consume tokens, not variant-specific classes.
- Charts default to grayscale. Add hue only when it encodes real category meaning.

## Base Tokens

| Token | Value | Use |
| --- | --- | --- |
| `bg-background` | `#fafafa` | Page background |
| `bg-card` | `#ffffff` | Card and sheet surface |
| `bg-muted` | `#f4f4f5` | Secondary surface |
| `border-border` | `#e4e4e7` | Borders and dividers |
| `text-foreground` | `#18181b` | Primary text |
| `text-muted-foreground` | `#71717a` | Secondary text |
| `bg-sidebar` | `#09090b` | Navigation shell in the slate theme |
| `bg-destructive` | `#ef4444` | Destructive and critical-only states |

## Runtime Themes

| Theme | Background | Sidebar | Accent |
| --- | --- | --- | --- |
| `slate` | `#fafafa` | `#09090b` | `#64748b` |
| `warm` | `#fafaf9` | `#1c1917` | `#78716c` |
| `cool` | `#f8fafc` | `#0c1222` | `#64748b` |
| `sage` | `#f8faf8` | `#0f1a14` | `#6b7d72` |
| `rose` | `#faf8f9` | `#1a0f14` | `#8a6a78` |

Runtime wiring:

- Storage key: `app-color-theme`
- DOM attribute: `data-color-theme`
- Event: `color-theme-changed`
- Default theme: `slate`

## Semantic Color Rules

| Concern | Rule |
| --- | --- |
| Destructive color | Reserve red for destructive and clinically urgent states |
| Positive trends | Green is allowed in analytics when it encodes positive direction |
| Priority state | Use semantic border or tokenized emphasis, not arbitrary fills |
| Charts | Default to themed chart variables; only add hue for real category meaning |
| Navigation shell | Use sidebar tokens, not ad hoc dark grays |

## Hard Rules

- Keep text contrast at WCAG AA minimum. Prefer AAA for critical information.
- Do not place normal-size red text on white backgrounds.
- Use dark surfaces with light text for persistent navigation regions when the spec calls for it.
- Preserve semantic token names across theme variants.
- Priority colors may exist for patient state, but the baseline UI should not depend on multiple bright hues.

## Common Checks

- If a component uses a hex code directly, it is probably wrong.
- If red is being used for a neutral action, it is wrong.
- If chart colors are introduced, confirm they represent data meaning, not decoration.
- If a new theme needs new component classes, the token contract is wrong.

## Open This Next

- Screen-specific color usage:
  - [left-sidebar.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/left-sidebar.md)
  - [right-sidebar.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/right-sidebar.md)
  - [patient-detail-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/patient-detail-page.md)
  - [statistics-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/statistics-page.md)
  - [settings-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/settings-page.md)
