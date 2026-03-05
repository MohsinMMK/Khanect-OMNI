# UI Reference Index

This folder is the single entry point for design-system reference work.

The structure is topic-first. Start with the smallest folder that matches the task. Each numbered folder is intentionally neutral and scoped to a single kind of decision.

## Reference Map

| Folder | Use it for |
| --- | --- |
| `01-color-and-theme` | Palette, semantic colors, runtime themes, contrast rules |
| `02-spacing-and-layout` | Spacing scale, grid, density, sidebar and card measurements |
| `03-typography-and-data-display` | Type scale, body text, codes, vitals, and dense data display |
| `04-components-and-patterns` | Reusable patterns, CVA usage, cards, forms, alerts, master-detail |
| `05-motion-and-interaction` | Duration, easing, feedback, reduced motion, when not to animate |
| `06-implementation-and-audit` | Reading order, workflow, audits, migration references |
| `07-screen-specifications` | Screen-level specifications and locked UI measurements |

## Most Common Tasks

| Task | Open first |
| --- | --- |
| Change color tokens or theme behavior | `01-color-and-theme/README.md` |
| Fix spacing or layout density | `02-spacing-and-layout/README.md` |
| Adjust text hierarchy or numeric display | `03-typography-and-data-display/README.md` |
| Build or refactor a shared component | `04-components-and-patterns/README.md` |
| Change motion or feedback behavior | `05-motion-and-interaction/README.md` |
| Review UI work before merging | `06-implementation-and-audit/README.md` |
| Modify a specific screen shell or locked layout | `07-screen-specifications/README.md` |

## Fast Path

1. Open the topic folder that matches the work.
2. Read that folder's `README.md`.
3. Open the linked spec if the task is screen-specific.

## Source Of Truth Rules

- Folder `01` through `06` define cross-cutting UI decisions.
- Folder `07` defines screen-specific locked behavior and measurements.
- If a cross-cutting rule and a screen spec disagree, prefer the live implementation and then update the stale doc.
- Do not create new one-off design docs outside this tree for UI work unless there is a product-level design change.

## Scope

This reference set covers design-system and UI documentation only.

- For backend or system architecture, use `.planning/codebase/`.
- For authentication, use `docs/auth/`.
- For security, use `docs/security/`.
