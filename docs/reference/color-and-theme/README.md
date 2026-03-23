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

The March 2026 theme-token hardening pass also removed the last Tailwind palette utility chains from active copilot, dashboard, patient-detail, and compliance UI. That contract is now enforced by `apps/web/src/features/settings/hooks/useColorTheme.test.ts`.

### Semantic Utility Mapping

Use these utility families in feature code:

| Meaning | Preferred utilities |
| --- | --- |
| Theme-owned CTA, selected state, copilot accent | `bg-primary`, `bg-primary/10`, `text-primary`, `border-primary/20` |
| Success / healthy / resolved | `bg-success`, `bg-success/10`, `text-success`, `border-success/20` |
| Warning / pending / needs review | `bg-warning`, `bg-warning/10`, `text-warning`, `text-warning-foreground`, `border-warning/20` |
| Error / failed / destructive | `bg-destructive`, `bg-destructive/10`, `text-destructive`, `border-destructive/20` |
| Informational / non-destructive notice | `bg-info`, `bg-info/10`, `text-info`, `text-info-foreground`, `border-info/20` |
| Neutral inactive or expired state | `bg-secondary`, `text-secondary-foreground` |
| Category accents inside data-heavy UI | `bg-chart-1` ... `bg-chart-5`, `text-chart-1` ... `text-chart-5` |

### Explicitly Avoid

- Tailwind palette utilities in feature code such as `bg-emerald-*`, `text-sky-*`, `border-amber-*`, `bg-red-*`, `text-violet-*`, or `bg-gray-*`
- One-off palette naming in docs such as "use emerald here" when the real contract is semantic (`success`, `primary`, `warning`, etc.)
- Theme-specific overrides in component logic when the token contract already carries the meaning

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
- [ ] If a feature component uses a Tailwind palette family (`emerald`, `sky`, `amber`, `red`, `violet`, `gray`, etc.), replace it with a semantic or chart token.

## Open This Next

- [left-sidebar.md](/D:/Khanect%20OMNI/docs/reference/screen-specs/admin/components/left-sidebar.md)
- [right-sidebar.md](/D:/Khanect%20OMNI/docs/reference/screen-specs/admin/components/right-sidebar.md)
- [patient-detail-page.md](/D:/Khanect%20OMNI/docs/reference/screen-specs/admin/patients.md)
- [statistics-page.md](/D:/Khanect%20OMNI/docs/reference/screen-specs/admin/statistics.md)
- [settings-page.md](/D:/Khanect%20OMNI/docs/reference/screen-specs/admin/settings.md)
