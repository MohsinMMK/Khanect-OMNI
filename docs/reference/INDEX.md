# Reference Index

Verified quick lookup for the live web shell, token contract, and fastest navigation paths.

## Quick Jump

| Need | Open |
| --- | --- |
| Route inventory | [`reference-map/routes.md`](./reference-map/routes.md) |
| Feature ownership | [`reference-map/features.md`](./reference-map/features.md) |
| Shell and sidebar behavior | [`reference-map/layout-and-shell.md`](./reference-map/layout-and-shell.md) |
| Persona screen docs | [`screen-specs/README.md`](./screen-specs/README.md) |
| Theme and semantic colors | [`color-and-theme/README.md`](./color-and-theme/README.md) |
| Layout measurements | [`spacing-and-layout/README.md`](./spacing-and-layout/README.md) |
| One-page design-system rules | [`08-design-system-quick-reference.md`](./08-design-system-quick-reference.md) |
| Mobile app notes | [`mobile/README.md`](./mobile/README.md) |

## Current Shell Constants

Validated against `apps/web/src/app/globals.css`, `UniversalLayout.tsx`, and `RightSidebarDrawer.tsx`.

| Concern | Value | Source |
| --- | --- | --- |
| Sidebar expanded width | `200px` | `sidebar-config` consumers |
| Sidebar collapsed width | `64px` | sidebar components |
| Layout content gap | `16px` | `--layout-content-gap` |
| Main content padding | `p-4` | `UniversalLayout.tsx` |
| Right rail width | `w-12` | `RightSidebarDrawer.tsx` |
| Drawer panel width | `w-[480px]` | `RightSidebarDrawer.tsx` |
| Top nav height | `48px` | `--topnav-height` |
| Subnav height | `40px` | `--subnav-height` |

## Current Shell Model

| Route group | Shell |
| --- | --- |
| `(dashboard)` | `UniversalLayout persona="admin"` |
| `(provider)` | `UniversalLayout persona="provider"` |
| `(facilities)` | `UniversalLayout persona="facilities"` |
| `(fulfillment)` | `UniversalLayout persona="fulfillment"` |
| `(platform)` | `PlatformLayout` |
| `(auth)` and root | route-owned pages inside root providers |

## Semantic UI Contract

| Concern | Use |
| --- | --- |
| Primary action and selected state | `bg-primary`, `bg-primary/10`, `text-primary`, `border-primary/20` |
| Success | `bg-success/10`, `text-success`, `border-success/20` |
| Warning | `bg-warning/10`, `text-warning`, `border-warning/20` |
| Destructive | `bg-destructive/10`, `text-destructive`, `border-destructive/20` |
| Info | `bg-info/10`, `text-info`, `border-info/20` |
| Category accents | `bg-chart-*`, `text-chart-*` |

Guardrail:

- `apps/web/src/features/settings/hooks/useColorTheme.test.ts` blocks raw Tailwind accent palettes in app source.

## Route and Persona Notes

- `admin`, `provider`, `facilities`, and `fulfillment` share `UniversalLayout`.
- `platform` is a separate shell family and should not be documented as a normal persona shell.
- auth and public pages belong in `reference-map/routes.md`, not under `screen-specs/`.
- `sidebar-config.ts` currently contains some admin links without matching App Router pages. Treat config and route inventory separately.
- mobile apps live under `apps/mobile-patient` and `apps/mobile-staff` and are documented separately in `mobile/`.

## Core Source Files

| File | Why it matters |
| --- | --- |
| `apps/web/src/app/layout.tsx` | root providers and top-level HTML/body shell |
| `apps/web/src/app/globals.css` | semantic tokens, layout variables, utility helpers |
| `apps/web/src/components/shared/layout/UniversalLayout.tsx` | main operational persona shell |
| `apps/web/src/components/shared/layout/RightSidebarDrawer.tsx` | shared right rail and drawer system |
| `apps/web/src/components/shared/layout/sidebar-config.ts` | persona navigation definitions |
| `apps/web/src/features/settings/hooks/useColorTheme.ts` | runtime theme variants |
| `apps/web/src/features/settings/hooks/useColorTheme.test.ts` | semantic color enforcement |

## Next Docs To Open

- route work: [`reference-map/routes.md`](./reference-map/routes.md)
- persona work: [`screen-specs/README.md`](./screen-specs/README.md)
- shell work: [`reference-map/layout-and-shell.md`](./reference-map/layout-and-shell.md)
- token work: [`color-and-theme/README.md`](./color-and-theme/README.md)
- mobile work: [`mobile/README.md`](./mobile/README.md)
