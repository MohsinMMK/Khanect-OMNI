# 01 Color and Theme

Use this folder when the task touches semantic tokens, runtime theme switching, status colors, chart colors, or shell surfaces.

## Verified Against

- `apps/web/components.json`
- `apps/web/src/app/globals.css`
- `apps/web/src/components/shared/providers/ThemeProvider.tsx`
- `apps/web/src/features/settings/hooks/useColorTheme.ts`
- `apps/web/src/features/settings/hooks/useColorTheme.test.ts`

## Current Contract

- The web app is semantic-token first. Feature code should prefer `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, and related token-backed utilities.
- Runtime accent switching is limited to `emerald`, `sky`, and `teal`.
- Status meaning stays semantic across themes: `success`, `warning`, `destructive`, and `info`.
- Charts use `chart-1` through `chart-5` plus helper tokens such as `chart-grid` and `chart-axis`.
- Shell surfaces should use sidebar and background tokens instead of ad hoc dark overlays or palette literals.

## Runtime Theme Model

| Concern | Current implementation |
| --- | --- |
| Storage key | `app-color-theme` |
| DOM attribute | `data-color-theme` |
| Broadcast event | `color-theme-changed` |
| Supported presets | `emerald`, `sky`, `teal` |
| Light and dark support | handled through shared semantic token names in `globals.css` |

## Semantic Utility Map

Use these utility families in feature code:

| Meaning | Preferred utilities |
| --- | --- |
| Theme-owned CTA, selected state, copilot accent | `bg-primary`, `bg-primary/10`, `text-primary`, `border-primary/20` |
| Success / resolved / healthy | `bg-success`, `bg-success/10`, `text-success`, `border-success/20` |
| Warning / pending / needs review | `bg-warning`, `bg-warning/10`, `text-warning`, `border-warning/20` |
| Error / failed / destructive | `bg-destructive`, `bg-destructive/10`, `text-destructive`, `border-destructive/20` |
| Informational / non-destructive notice | `bg-info`, `bg-info/10`, `text-info`, `border-info/20` |
| Neutral inactive state | `bg-secondary`, `text-secondary-foreground` |
| Category accents inside charts or dashboards | `bg-chart-1` to `bg-chart-5`, `text-chart-1` to `text-chart-5` |

## Guardrails

- `useColorTheme.test.ts` blocks raw Tailwind palette utility families such as `emerald`, `sky`, `amber`, `red`, `violet`, `indigo`, and `gray` in app source.
- Theme-specific values belong in `globals.css`, not in feature component class strings.
- If a new screen seems to need a theme-specific class, the token contract is usually the thing that needs adjustment.

## Explicitly Avoid

- raw palette utilities such as `bg-emerald-*`, `text-sky-*`, `border-amber-*`, `bg-red-*`, or `text-gray-*`
- hex colors, custom `rgb(...)` overlays, or `shadow-black/*` chains in feature code
- prose that tells readers to use a hue name when the real rule is semantic

## What To Check First

- If the task is about runtime theme switching, read `useColorTheme.ts` and `ThemeProvider.tsx`.
- If the task is about surface tokens or chart colors, read `globals.css`.
- If a doc and code disagree, follow [`../reference-map/source-of-truth.md`](../reference-map/source-of-truth.md).

## Related Docs

- [`../reference-map/layout-and-shell.md`](../reference-map/layout-and-shell.md)
- [`../screen-specs/admin/settings.md`](../screen-specs/admin/settings.md)
- [`../screen-specs/admin/statistics.md`](../screen-specs/admin/statistics.md)
- [`../08-design-system-quick-reference.md`](../08-design-system-quick-reference.md)
- [`../10-shadcn-compliance.md`](../10-shadcn-compliance.md)
