# UI Reference

This folder is the UI-first reference surface for the live `apps/web-vite` frontend and mobile apps.

Use it to move quickly between:

- routes
- personas
- feature ownership
- layout and shell behavior
- shared design-system rules

For broader architecture, testing, and technical concerns, use `.planning/codebase/` instead.

## Quick Start

| Task | Open first |
| --- | --- |
| I know the route | [`reference-map/routes.md`](./reference-map/routes.md) |
| I know the feature | [`reference-map/features.md`](./reference-map/features.md) |
| I need shell or sidebar behavior | [`reference-map/layout-and-shell.md`](./reference-map/layout-and-shell.md) |
| I need persona-owned screen docs | [`screen-specs/README.md`](./screen-specs/README.md) |
| I need token or theme rules | [`color-and-theme/README.md`](./color-and-theme/README.md) |
| I need spacing or layout constants | [`spacing-and-layout/README.md`](./spacing-and-layout/README.md) |
| I need component conventions | [`components/README.md`](./components/README.md) |
| I need accessibility guidance | [`accessibility/README.md`](./accessibility/README.md) |
| I need one-page constants | [`INDEX.md`](./INDEX.md) |
| I need mobile app notes | [`mobile/README.md`](./mobile/README.md) |
| I need data-layer patterns | [`data-layer/README.md`](./data-layer/README.md) |
| I need server function patterns | [`server-functions/README.md`](./server-functions/README.md) |

## Folder Map

| Folder/File | Role |
| --- | --- |
| `reference-map/` | verified route, feature, and shell inventories |
| `screen-specs/` | persona-owned screen docs |
| `color-and-theme/` | semantic color tokens, runtime themes, chart rules |
| `spacing-and-layout/` | layout constants, density, measurements |
| `typography/` | type scale and dense data-display rules |
| `components/` | reusable UI patterns and composition rules |
| `motion/` | motion and reduced-motion guidance |
| `accessibility/` | keyboard, contrast, screen-reader, and motion-preference guidance |
| `frontend-patterns/` | frontend conventions that shape UI composition |
| `mobile/` | supplementary notes for the Expo mobile apps |
| `data-layer/` | TanStack Query hooks, caching, data fetching patterns |
| `server-functions/` | TanStack Start server functions, middleware patterns |
| `08-design-system-quick-reference.md` | compact web design-system cheatsheet |
| `10-shadcn-compliance.md` | shadcn and Base UI conventions |

## How To Use This With The Codebase

Open code first when the docs and implementation differ.

### Web-Vite Primary Code Anchors:

- `apps/web-vite/app/routes/__root.tsx` - Root layout
- `apps/web-vite/app/routes/*.tsx` - Route definitions
- `apps/web-vite/app/components/shell/` - Sidebar and shell components
- `apps/web-vite/app/components/shell/sidebar-config.ts` - Navigation links
- `apps/web-vite/app/lib/server-fns/` - Server functions
- `apps/web-vite/app/lib/auth/` - Authentication logic
- `apps/web-vite/src/globals.css` - Global styles and CSS variables

### Mobile Primary Code Anchors:

- `apps/mobile-patient/src/app/` - Patient app screens
- `apps/mobile-staff/src/app/` - Staff app screens
- `apps/mobile-*/src/components/` - Shared mobile components
- `apps/mobile-*/src/lib/api.ts` - tRPC client
- `apps/mobile-*/src/db/` - WatermelonDB schema and repositories

Then use this folder in this order:

1. `reference-map/` to find the live route, feature, or shell file
2. `screen-specs/` to understand the current UX contract
3. cross-cutting docs to apply the shared token, spacing, and accessibility rules

## Scope Boundaries

This folder covers frontend UI reference only.

- For architecture and structure: `.planning/codebase/`
- For auth workflows and incidents: `docs/auth/`
- For security controls: `docs/security/`
- For operational runbooks: `docs/operations/`
- For API documentation: `docs/api/`

## Maintenance Rule

Do not leave speculative prose in this tree.

If a route, layout, or component is not verified in source:

- mark it as a gap
- link to the live file
- do not describe it as settled behavior
