# UI Reference Index

This folder is the single entry point for design-system reference work.

The structure is topic-first. Start with the smallest folder that matches the task. Each numbered folder is scoped to one kind of decision.

## Reference Map

| Folder | Use it for |
| --- | --- |
| `01-color-and-theme` | Palette, semantic tokens, runtime themes (`emerald`/`sky`/`teal`), contrast rules, chart colors |
| `02-spacing-and-layout` | Spacing scale, grid, density, sidebar and card measurements |
| `03-typography-and-data-display` | Type scale, body text, codes, vitals, and dense data display |
| `04-components-and-patterns` | Reusable patterns, CVA usage, cards, forms, alerts, master-detail |
| `05-motion-and-interaction` | Duration, easing, feedback, reduced motion, shell interaction behavior |
| `06-implementation-and-audit` | Reading order, workflow, audits, Base UI migration references |
| `07-screen-specifications` | Screen-level specifications and locked UI measurements |

## Quick Start

| Task | Open first |
| --- | --- |
| Change color tokens or theme behavior | `01-color-and-theme/README.md` |
| Fix spacing or layout density | `02-spacing-and-layout/README.md` |
| Adjust text hierarchy or numeric display | `03-typography-and-data-display/README.md` |
| Build or refactor a shared component | `04-components-and-patterns/README.md` |
| Change motion or feedback behavior | `05-motion-and-interaction/README.md` |
| Review UI work before merging | `06-implementation-and-audit/README.md` |
| Modify a specific screen shell or locked layout | `07-screen-specifications/README.md` |

## Current Design System

**Stack:** shadcn `base-nova` style + Base UI-backed local primitives + neutral base + Phosphor icons + semantic OKLCH tokens

**Key files:**
- `apps/web/components.json` - shadcn/ui configuration
- `apps/web/src/app/globals.css` - CSS variables, theme variants, and utility tokens
- `apps/web/src/components/ui/` - Base UI-backed primitives
- `apps/web/src/components/icons/phosphor.tsx` - Icon compatibility layer
- `apps/web/src/features/settings/hooks/useColorTheme.ts` - runtime theme variants

## Source Of Truth Rules

- Folders `01` through `06` define cross-cutting UI decisions.
- Folder `07` defines screen-specific locked behavior and measurements.
- If a cross-cutting rule and a screen spec disagree, prefer the live implementation and then update the stale doc.
- Do not create one-off design docs outside this tree unless the change is product-level and intentionally broader than the design system.

## Scope

This reference set covers design-system and UI documentation only.

- For architecture and system state, use `.planning/codebase/`.
- For auth, use `docs/auth/`.
- For security, use `docs/security/`.
- For dated implementation history, use `docs/plans/`.
