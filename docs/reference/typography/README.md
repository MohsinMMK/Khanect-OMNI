# 03 Typography and Data Display

Use this folder when the task changes text hierarchy, numeric data display, IDs, table readability, or scan-heavy clinical content.

## Verified Against

- `apps/web-vite/app/app/layout.tsx`
- `apps/web-vite/app/app/globals.css`
- `apps/web-vite/app/components/ui/field.tsx`

## Current Type Contract

- The root app shell loads `Outfit` and exposes it as `--font-sans`.
- The monospace stack comes from `--font-mono` in `globals.css`.
- Global heading styling applies `font-semibold tracking-tight`.
- Secondary body copy should use semantic text tokens such as `text-muted-foreground`.

## Data Display Rules

| Content type | Preferred treatment |
| --- | --- |
| IDs, MRNs, codes | `font-mono` |
| Vitals, counts, aligned metrics | `tabular-nums` |
| Primary screen copy | `font-sans` with semantic text color |
| Supporting copy | `text-muted-foreground` |
| Field labels and dense helper text | use the shared `Field*` composition from `field.tsx` |

## What The Docs Should Not Claim

- There is no separate frontend typography token file beyond the global font variables and shared classes in `globals.css`.
- The web app has i18n utilities, but the current runtime remains primarily English. Do not document the interface as fully localized.
- Do not introduce raw palette text classes such as `text-zinc-*` or `text-gray-*` in reference examples.

## Practical Checks

- If numbers jump horizontally in a column, add `tabular-nums`.
- If a record ID reads like ordinary body text, use `font-mono`.
- If secondary copy is louder than the primary measure, the hierarchy is wrong.
- If a new doc needs an exact text size claim, verify it from the component instead of inventing a token that does not exist.

## Related Docs

- [`../screen-specs/admin/patients.md`](../screen-specs/admin/patients.md)
- [`../screen-specs/admin/statistics.md`](../screen-specs/admin/statistics.md)
- [`../components/README.md`](../components/README.md)
- [`../frontend-patterns/i18n.md`](../frontend-patterns/i18n.md)
