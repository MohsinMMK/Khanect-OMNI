# Design System Index

> Verified quick lookup for the live web shell, token contract, and fastest navigation paths.


---

## Source: INDEX.md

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

Validated against `apps/web-vite/app/globals.css`, `AppShell.tsx`, and `RightSidebarDrawer.tsx`.

| Concern | Value | Source |
| --- | --- | --- |
| Sidebar expanded width | `240px` (`15rem`) | `sidebar.tsx` |
| Sidebar collapsed width | `64px` (`4rem`) | `sidebar.tsx` |
| Layout content gap | `16px` | `--layout-content-gap` |
| Main content padding | `p-4` | `AppShell.tsx` |
| Drawer panel width | `w-[480px]` | `RightSidebarDrawer.tsx` |
| Top nav height | `56px` | `TopNav.tsx` (`h-14`) |
| Subnav height | `40px` | `--subnav-height` |

## Current Shell Model

| Route group | Shell |
| --- | --- |
| `(dashboard)` | `AppShell persona="admin"` |
| `(provider)` | `AppShell persona="provider"` |
| `(facilities)` | `AppShell persona="facilities"` |
| `(fulfillment)` | `AppShell persona="fulfillment"` |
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

- No dedicated palette-ban test is currently checked in; validate semantic color usage against `apps/web-vite/app/globals.css` and app source.

## Route and Persona Notes

- `admin`, `provider`, `facilities`, and `fulfillment` share `AppShell`.
- `platform` is a separate shell family and should not be documented as a normal persona shell.
- auth and public pages belong in `reference-map/routes.md`, not under `screen-specs/`.
- All admin config routes now have matching route files. Config and route inventory are in sync.
- mobile apps live under `apps/mobile-patient` and `apps/mobile-staff` and are documented separately in `mobile/`.

## Core Source Files

| File | Why it matters |
| --- | --- |
| `apps/web-vite/app/routes/__root.tsx` | root providers and top-level HTML/body shell |
| `apps/web-vite/app/globals.css` | semantic tokens, layout variables, utility helpers |
| `apps/web-vite/app/components/shell/AppShell.tsx` | main operational persona shell |
| `apps/web-vite/app/components/shell/RightSidebarDrawer.tsx` | shared right drawer system |
| `apps/web-vite/app/components/shell/TopNav.tsx` | sticky top navigation bar |
| `apps/web-vite/app/components/shell/sidebar-config.ts` | persona navigation definitions |
| `packages/ui/src/styles/globals.css` | shared preset token contract |

## Next Docs To Open

- route work: [`reference-map/routes.md`](./reference-map/routes.md)
- persona work: [`screen-specs/README.md`](./screen-specs/README.md)
- shell work: [`reference-map/layout-and-shell.md`](./reference-map/layout-and-shell.md)
- token work: [`color-and-theme/README.md`](./color-and-theme/README.md)
- mobile work: [`mobile/README.md`](./mobile/README.md)


---

## Source: README.md

# UI Reference

This folder is the UI-first reference surface for the live `apps/web-vite` frontend and mobile apps.

Use it to move quickly between:

- routes
- personas
- feature ownership
- layout and shell behavior
- shared design-system rules

For broader architecture, testing, and technical concerns, use `docs/10-system/`, `docs/30-runbooks/`, and `AGENTS.md` instead.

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
- `apps/web-vite/app/globals.css` - Global styles and CSS variables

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

- For architecture and structure: `docs/10-system/architecture.md` and `AGENTS.md`
- For auth workflows and incidents: `docs/10-system/auth-and-security.md`
- For security controls: `docs/security/`
- For operational runbooks: `docs/30-runbooks/`
- For API documentation: `docs/10-system/api.md`

## Maintenance Rule

Do not leave speculative prose in this tree.

If a route, layout, or component is not verified in source:

- mark it as a gap
- link to the live file
- do not describe it as settled behavior


---

## Source: 08-design-system-quick-reference.md

# Design System Quick Reference

> One-page reference for the current Khanect OMNI web design system.

## At a Glance

| Aspect | Value |
| --- | --- |
| Registry style | shadcn `base-mira` (`b1D2dyKm`) |
| Primitive layer | Base UI-backed shared monorepo package |
| Base color | `neutral` |
| Default accent preset | `emerald` |
| Runtime theme presets | `emerald`, `sky`, `teal` |
| Main shell | `AppShell` for admin, provider, facilities, fulfillment |
| Platform shell | `apps/web-vite/app/routes/_platform.platform.lazy.tsx` |
| Spacing rule | `gap-*`, not `space-x/y-*` |
| Icons | `@/components/icons/phosphor` |
| CSS theme model | shared semantic CSS variables in `packages/ui/src/styles/globals.css` |
| Package manager | pnpm |
| Task runner | Nx |
| React | 19 |
| TanStack Start | Vite+ / React 19 |

## Core Tokens

| Token | Use |
| --- | --- |
| `--background` / `--foreground` | app background and primary text |
| `--card` / `--card-foreground` | elevated surfaces |
| `--muted` / `--muted-foreground` | secondary surfaces and supporting copy |
| `--border` / `--input` / `--ring` | dividers, inputs, focus rings |
| `--primary` / `--primary-foreground` | theme-owned CTA and selected state |
| `--success` / `--warning` / `--info` / `--destructive` | semantic status surfaces |
| `--chart-1` to `--chart-5` | chart and category accents |

## Theme Rules

- Use semantic classes such as `bg-card`, `text-muted-foreground`, `border-border`, and `bg-primary`.
- Theme presets override shared token values; components should not know which preset is active.
- Do not add direct `hex`, `rgb(...)`, `bg-white`, `text-black`, or `shadow-black/*` values in feature code.
- Do not ship Tailwind palette utilities such as `bg-emerald-*`, `text-sky-*`, or `border-amber-*` in feature code.

## Semantic State Mapping

| Intent | Use |
| --- | --- |
| Theme accent / selected / copilot CTA | `bg-primary/10 text-primary border-primary/20` |
| Success | `bg-success/10 text-success border-success/20` |
| Warning / pending | `bg-warning/10 text-warning border-warning/20` |
| Error / failure | `bg-destructive/10 text-destructive border-destructive/20` |
| Info / notice | `bg-info/10 text-info border-info/20` |
| Neutral inactive | `bg-secondary text-secondary-foreground` |
| Category accent | `bg-chart-* text-chart-*` |

## Layout

| Element | Value |
| --- | --- |
| Content padding | `16px` (`p-4`) |
| Top nav height | `56px` (`h-14`) |
| Subnav height | `40px` |
| Sidebar expanded width | `240px` (`15rem`) |
| Sidebar collapsed width | `64px` (`4rem`) |
| Drawer panel width | `480px` (`w-[480px]`) |

### Shell Use

```tsx
import { AppShell } from '@/components/shell/AppShell'

<AppShell persona="admin|provider|facilities|fulfillment">
  {children}
</AppShell>
```

Platform routes are the exception and use the `_platform` route group in `apps/web-vite/app/routes/`.

## Preferred Patterns

```tsx
// Tokenized card shell
<div className="rounded-3xl border border-border bg-card shadow-soft">
  {/* Content */}
</div>

// Standard form field stack
<FieldGroup>
  <Field>
    <FieldLabel htmlFor="name">Name</FieldLabel>
    <Input id="name" />
  </Field>
</FieldGroup>

// Horizontal spacing
<div className="flex gap-4">
  <Button>Save</Button>
  <Button variant="outline">Cancel</Button>
</div>
```

## Commands

```bash
pnpm --filter @khanect/web-vite run lint
pnpm --filter @khanect/web-vite run typecheck
pnpm --filter @khanect/web-vite run test:run
pnpm --filter @khanect/web-vite run build
```

## File Locations

| Type | Location |
| --- | --- |
| Theme tokens | `packages/ui/src/styles/globals.css` |
| App-specific utilities | `apps/web-vite/app/globals.css` |
| Shell map | `docs/reference/reference-map/layout-and-shell.md` |
| UI primitives | `packages/ui/src/components/` |
| Icons | `apps/web-vite/app/components/icons/phosphor.tsx` |
| shadcn registry config | `apps/web-vite/components.json` and `packages/ui/components.json` |

## Common Mistakes

| Wrong | Correct |
| --- | --- |
| `bg-[#ffffff]` | `bg-card` |
| `text-zinc-500` | `text-muted-foreground` |
| `bg-emerald-50 text-emerald-700` | `bg-success/10 text-success` |
| `bg-sky-50 text-sky-700` | `bg-info/10 text-info` |
| `bg-red-50 text-red-700` | `bg-destructive/10 text-destructive` |
| `bg-amber-50 text-amber-700` | `bg-warning/10 text-warning` |
| `shadow-black/20` | `shadow-soft` or `shadow-elevated` |
| `from 'lucide-react'` | `from '@/components/icons/phosphor'` |
| `space-y-4` | `flex flex-col gap-4` |
| `space-x-2` | `flex gap-2` |
| manual `dark:` overrides | semantic tokens |
| stale `384px` drawer docs | `48px` rail plus `480px` drawer panel |

## CI Guardrail

The shared preset contract lives in `packages/ui/src/styles/globals.css`; app-specific semantic tokens are extended in `apps/web-vite/app/globals.css`.

## Resources

- [`./reference-map/layout-and-shell.md`](./reference-map/layout-and-shell.md)
- [`./reference-map/source-of-truth.md`](./reference-map/source-of-truth.md)
- [`./10-shadcn-compliance.md`](./10-shadcn-compliance.md)
- [`./frontend-patterns/data-fetching.md`](./frontend-patterns/data-fetching.md)


---

## Source: 10-shadcn-compliance.md

# shadcn/ui Compliance Guide

Use this guide when updating shared UI primitives or reviewing feature markup against the repo's current shadcn and Base UI contract.

## Verified Against

- `apps/web-vite/components.json`
- `packages/ui/components.json`
- `packages/ui/src/styles/globals.css`
- `packages/ui/src/components/button.tsx`
- `packages/ui/src/components/card.tsx`
- `packages/ui/src/components/field.tsx`
- `packages/ui/src/components/select.tsx`
- `apps/web-vite/app/globals.css`

## Project Baseline

- style preset: `base-mira` via preset `b1D2dyKm`
- primitive layer: Base UI-backed shared monorepo package
- icon library: `phosphor`
- CSS variables: enabled through `packages/ui/src/styles/globals.css`

## Critical Rules

### 1. Use `gap-*`, not `space-*`

- layout spacing should use `flex` or `grid` with `gap-*`
- do not introduce `space-x-*` or `space-y-*` in new work

### 2. Use semantic tokens

- use `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, and semantic status utilities
- do not ship `bg-emerald-*`, `text-sky-*`, `border-amber-*`, `bg-red-*`, `text-violet-*`, or similar palette classes in app source
- no dedicated palette-ban test is currently checked in; verify against app source and the semantic token contract

### 3. Use `size-*` for equal dimensions

- prefer `size-4`, `size-10`, and similar utilities over separate equal `w-* h-*` pairs

### 4. Use `cn()` for conditional classes

- shared class assembly should go through `cn()` from `@khanect/ui/lib/utils`

### 5. Avoid manual dark-mode overrides

- rely on semantic tokens instead of `dark:bg-*` or `dark:text-*` pairs when shared tokens already express the intent

### 6. Respect component composition

| Pattern | Preferred composition |
| --- | --- |
| cards | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` |
| forms | `FieldGroup`, `Field`, `FieldLabel`, `FieldDescription`, `FieldError` |
| selects | `SelectContent` with `SelectGroup` and `SelectItem` |
| overlays | `DialogHeader`, `DialogTitle`, and `DialogDescription` inside dialog or sheet content |

### 7. Use the repo icon wrapper

- import icons from `@/components/icons/phosphor`
- do not add new direct `lucide-react` imports in feature code

### 8. Prefer existing primitives

- use `Separator`, `Skeleton`, `Alert`, `Badge`, `Toaster`/`toast()` from `@khanect/ui/components/sonner`, and the shared field/card primitives before inventing custom markup

## Verification Commands

```bash
pnpm --filter @khanect/web-vite run lint
pnpm --filter @khanect/web-vite run typecheck
pnpm --filter @khanect/web-vite run test:run
pnpm --filter @khanect/web-vite run build
```

## Review Checklist

- [ ] spacing uses `gap-*`
- [ ] colors use semantic tokens
- [ ] equal icon or avatar dimensions use `size-*`
- [ ] conditional classes use `cn()`
- [ ] cards and fields use the shared `@khanect/ui` composition
- [ ] icons come from the Phosphor wrapper
- [ ] no stale `384px` right-drawer assumption leaked into shared UI docs

## Related Docs

- [`./components/README.md`](./components/README.md)
- [`./08-design-system-quick-reference.md`](./08-design-system-quick-reference.md)
- [`./reference-map/source-of-truth.md`](./reference-map/source-of-truth.md)


---

## Source: README.md

# 01 Color and Theme

Use this folder when the task touches semantic tokens, runtime theme switching, status colors, chart colors, or shell surfaces.

## Verified Against

- `apps/web-vite/components.json`
- `apps/web-vite/app/globals.css`
- `packages/ui/src/styles/globals.css`
- `apps/web-vite/app/routes/_authenticated._admin.settings.tsx`

## Current Contract

- The web app is semantic-token first. Feature code should prefer `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, and related token-backed utilities.
- Runtime accent switching is limited to `emerald`, `sky`, and `teal`.
- Status meaning stays semantic across themes: `success`, `warning`, `destructive`, and `info`.
- Charts use `chart-1` through `chart-5` plus helper tokens such as `chart-grid` and `chart-axis`.
- Shell surfaces should use sidebar and background tokens instead of ad hoc dark overlays or palette literals.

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

- Theme-specific values belong in `globals.css`, not in feature component class strings.
- If a new screen seems to need a theme-specific class, the token contract is usually the thing that needs adjustment.
- No dedicated palette-ban test is currently checked in; verify semantic color usage against app source and the token files above.

## Explicitly Avoid

- raw palette utilities such as `bg-emerald-*`, `text-sky-*`, `border-amber-*`, `bg-red-*`, or `text-gray-*`
- hex colors, custom `rgb(...)` overlays, or `shadow-black/*` chains in feature code
- prose that tells readers to use a hue name when the real rule is semantic

## What To Check First

- If the task is about surface tokens or chart colors, read `apps/web-vite/app/globals.css` and `packages/ui/src/styles/globals.css`.
- If the task is about the current settings implementation, read `apps/web-vite/app/routes/_authenticated._admin.settings.tsx`.
- If a doc and code disagree, follow [`../reference-map/source-of-truth.md`](../reference-map/source-of-truth.md).

## Related Docs

- [`../reference-map/layout-and-shell.md`](../reference-map/layout-and-shell.md)
- [`../screen-specs/admin/settings.md`](../screen-specs/admin/settings.md)
- [`../screen-specs/admin/statistics.md`](../screen-specs/admin/statistics.md)
- [`../08-design-system-quick-reference.md`](../08-design-system-quick-reference.md)
- [`../10-shadcn-compliance.md`](../10-shadcn-compliance.md)


---

## Source: README.md

# 02 Spacing and Layout

Use this folder when the task changes shell composition, spacing, density, grids, sidebars, drawers, or responsive page structure.

## Verified Against

- `apps/web-vite/app/app/globals.css`
- `apps/web-vite/app/app/(platform)/layout.tsx`
- `apps/web-vite/app/components/shell/AppShell.tsx`
- `apps/web-vite/app/components/shell/RightSidebarDrawer.tsx`
- `apps/web-vite/app/components/shell/__tests__/layout-spacing.test.tsx`

## Layout Rules That Are Actually Enforced

- Treat `4px` as the atomic spacing increment.
- Prefer `gap-*` for layout spacing. Do not use `space-x-*` or `space-y-*` in new UI.
- `AppShell` is the standard shell for `admin`, `provider`, `facilities`, and `fulfillment`.
- Platform routes use a separate shell in `apps/web-vite/app/app/(platform)/layout.tsx`.

## Current Shell Measurements

| Concern | Live value | Source |
| --- | --- | --- |
| Content padding | `p-4` (`16px`) | `AppShell.tsx` |
| Right drawer gap | `w-[480px]` when open | `RightSidebarDrawer.tsx` |
| Sidebar width, expanded | `240px` (`15rem`) | `sidebar.tsx` |
| Sidebar width, collapsed | `64px` (`4rem`) | `sidebar.tsx` |
| Drawer panel width | `w-[480px]` | `RightSidebarDrawer.tsx` |
| Top nav height | `56px` | `TopNav.tsx` (`h-14`) |
| Subnav height | `40px` | `globals.css` |
| Shared layout gap token | `--layout-content-gap = 16px` | `globals.css` |

## Authenticated Page Heading Contract

- Authenticated page content starts from the `AppShell` content inset; do not add route-level `p-6`, `px-4`, `pt-4`, or `mt-6` before the first heading.
- Use `PageSurface` and `PageHeader` from `apps/web-vite/app/components/shell/PageSurface.tsx` for route-owned page headings.
- Page titles use `text-2xl font-semibold tracking-tight`; subtitles sit directly below in muted text with tight spacing.
- Cards frame data, forms, tables, and panels. Do not wrap a route title/subtitle/search header in a card just to create page chrome.
- Full-height canvases such as schedules, boards, dashboards, and patient workspaces may keep their internal layout, but their first visible route heading should align to the same start point.

## Important Drift To Remember

The live shell drawer is `480px` wide (`w-[480px]`). Use the shell implementation (`RightSidebarDrawer.tsx`) as the source of truth.

## Shell Behavior

| Shell | Current behavior |
| --- | --- |
| `AppShell` | wraps tenant context, command palette, sidebar provider, top nav, and optional right drawer |
| admin/provider | render the shared right drawer |
| facilities/fulfillment | use `AppShell` but do not currently render the shared right drawer |
| `/schedule` and `/provider/schedule` | switch the main area to `overflow-hidden` |
| platform | uses its own sidebar shell, not `AppShell` |

## Layout Helpers

`globals.css` exposes helper utilities tied to `--layout-content-gap`:

- `.app-layout-gap-left`
- `.app-layout-gap-right`
- `.app-layout-gap-mx`
- `.app-layout-gap-x`

Use those only when a shared shell spacing helper is the right abstraction. Do not introduce new arbitrary layout helper names without checking the existing utilities first.

## Common Checks

- If spacing is not divisible by `4`, it is suspect.
- If a layout doc still says the right drawer is `384px`, it is stale.
- If a route is platform-owned, do not describe it as an `AppShell` persona page.
- If a flex or grid stack uses `space-*`, rewrite it to `gap-*`.

## Related Docs

- [`./patterns.md`](./patterns.md) — Layout and shell patterns
- [`./left-sidebar.md`](./left-sidebar.md) — Shared sidebar specification
- [`./screen-admin.md`](./screen-admin.md) — Right sidebar and admin settings


---

## Source: README.md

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
