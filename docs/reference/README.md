# UI Reference Index

> This folder is the single entry point for design-system reference work.

## Quick Start

| Task | Open First |
|------|------------|
| Change color tokens or theme behavior | [`color-and-theme/`](./color-and-theme/) |
| Fix spacing or layout density | [`spacing-and-layout/`](./spacing-and-layout/) |
| Adjust text hierarchy or numeric display | [`typography/`](./typography/) |
| Build or refactor a shared component | [`components/`](./components/) |
| Change motion or feedback behavior | [`motion/`](./motion/) |
| Accessibility concerns | [`accessibility/`](./accessibility/) |
| Modify a specific screen shell | [`screen-specs/`](./screen-specs/) → choose persona |
| Configuration, i18n, data fetching | [`frontend-patterns/`](./frontend-patterns/) |
| Quick token lookup | [`INDEX.md`](./INDEX.md) |
| Quick patterns cheat sheet | [`08-design-system-quick-reference.md`](./08-design-system-quick-reference.md) |
| shadcn/ui compliance | [`10-shadcn-compliance.md`](./10-shadcn-compliance.md) |

## Reference Map

| Folder/File | Use it for |
|-------------|------------|
| `color-and-theme/` | Palette, semantic tokens, runtime themes, contrast rules |
| `spacing-and-layout/` | Spacing scale, grid, density, sidebar measurements |
| `typography/` | Type scale, body text, codes, vitals display |
| `components/` | Reusable patterns, CVA, cards, forms, alerts |
| `motion/` | Duration, easing, feedback, reduced motion |
| `accessibility/` | A11y patterns, keyboard nav, screen readers, contrast |
| `screen-specs/` | Screen specs by persona (admin/provider/facilities/fulfillment) |
| `frontend-patterns/` | Config system, feature flags, i18n, data fetching |
| `INDEX.md` | Master token reference and decision tree |
| `08-design-system-quick-reference.md` | One-page cheat sheet |
| `10-shadcn-compliance.md` | shadcn/ui rules and best practices |
| `mobile-healthcare-ux-quick-reference.md` | Mobile healthcare UX quick reference |
| `mobile-healthcare-ux-research.md` | Mobile healthcare UX research |

## Current Design System

**Stack:** shadcn `base-nova` style + Base UI-backed local primitives + neutral base + Phosphor icons + semantic OKLCH tokens

**Key files:**
- `apps/web/components.json` - shadcn/ui configuration
- `apps/web/src/app/globals.css` - CSS variables and utility tokens
- `apps/web/src/components/ui/` - Base UI-backed primitives
- `apps/web/src/components/shared/layout/UniversalLayout.tsx` - Single layout for all personas
- `apps/web/src/config/index.ts` - Centralized configuration
- `apps/web/src/features/settings/hooks/useColorTheme.ts` - Runtime theme variants

**Standards:**
- **16px padding** (`p-4`) on all layouts via UniversalLayout
- **gap-*** for spacing (never `space-x/y-*`)
- **Semantic tokens** for colors (never raw hex/rgb)
- **No Tailwind palette utilities in feature code** (`bg-emerald-*`, `text-sky-*`, `border-amber-*`, etc.)

## Source Of Truth Rules

- Cross-cutting folders (color, spacing, typography, components, motion, accessibility) define shared UI decisions.
- Screen specs define persona-specific locked behavior and measurements.
- If a cross-cutting rule and a screen spec disagree, prefer the live implementation and then update the stale doc.
- Do not create one-off design docs outside this tree unless the change is product-level.

## Scope

This reference set covers design-system and UI documentation only.

- For architecture: `.planning/codebase/`
- For auth: `docs/auth/`
- For security: `docs/security/`
- For operations runbooks: `docs/operations/`
