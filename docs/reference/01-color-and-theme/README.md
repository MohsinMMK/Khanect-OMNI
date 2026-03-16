# 01 Color and Theme

Use this folder when the task touches tokens, surface colors, semantic status colors, runtime themes, or chart colors.

## Current Design System

**Configuration:** `apps/web/components.json`
- Style: `base-nova`
- Base color: `neutral`
- Icon library: `phosphor`
- CSS variables: enabled through `src/app/globals.css`

## Primary Decisions

- The system is semantic-token first. Component code should prefer `bg-card`, `text-muted-foreground`, `border-border`, `shadow-soft`, and related token-backed utilities over palette literals.
- The default runtime accent is emerald, with `sky` and `teal` available as supported variants through `useColorTheme`.
- Status colors remain semantic: `--destructive`, `--warning`, `--success`, and `--info`.
- Charts use `--chart-1` through `--chart-5` plus helper tokens such as `--chart-grid` and `--chart-axis`.
- Persistent navigation and shell surfaces should rely on sidebar tokens, not one-off dark grays or hardcoded black overlays.

## Runtime Color Themes

Current variants exposed by `src/features/settings/hooks/useColorTheme.ts`:

| Theme | Primary Accent | Notes |
| --- | --- | --- |
| `emerald` | `oklch(0.508 0.118 165.612)` | Default runtime theme |
| `sky` | `oklch(0.5 0.134 242.749)` | Cooler informational variant |
| `teal` | `oklch(0.511 0.096 186.391)` | Softer clinical alternative |

**Runtime wiring:**
- Storage key: `app-color-theme`
- DOM attribute: `data-color-theme`
- Event: `color-theme-changed`
- Default theme: `emerald`

## Core Token Rules

| Concern | Rule |
| --- | --- |
| Page and surface backgrounds | Use `--background`, `--card`, `--popover`, `--sidebar` |
| Primary text | Use `--foreground` or `--card-foreground` |
| Secondary text | Use `--muted-foreground` |
| Actions and emphasis | Use `--primary` and `--primary-foreground` |
| Borders and inputs | Use `--border`, `--input`, `--ring` |
| Status messaging | Use semantic status tokens instead of ad hoc colors |
| Charts | Use `--chart-*` tokens and chart helper variables |

## Recent Cleanup Notes

The March 2026 cleanup batches removed the remaining hardcoded black/white overlays, tooltip shadow literals, and palette assertions from the active web surfaces. Current guidance is:

- Do not introduce hex colors or raw `rgb(...)` shadows in component code.
- Do not use `shadow-black/*` utility chains for new UI work.
- Use semantic utilities from `globals.css` when elevated surfaces are needed.
- Keep tests aligned to semantic tokens rather than implementation-specific palette literals.

## Hard Rules

- Keep text contrast at WCAG AA minimum. Prefer AAA for clinically critical information.
- Preserve semantic token names across theme variants.
- Use direct palette hue only when it represents actual state or category meaning.
- Reserve destructive red for destructive or clinically urgent states.
- If a component needs a new variant per theme, the token contract is probably wrong.

## Common Checks

- [ ] If a component uses a direct hex value, it is probably wrong.
- [ ] If a chart introduces a new hue, confirm it represents real data meaning.
- [ ] If a tooltip or overlay uses raw black/white alpha values, replace it with a token-backed style.
- [ ] If tests assert specific palette literals instead of semantic tokens, tighten the test.

## Open This Next

- [left-sidebar.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/admin/components/left-sidebar.md)
- [right-sidebar.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/admin/components/right-sidebar.md)
- [patient-detail-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/admin/patients.md)
- [statistics-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/admin/statistics.md)
- [settings-page.md](/D:/Khanect%20OMNI/docs/reference/07-screen-specifications/admin/settings.md)
