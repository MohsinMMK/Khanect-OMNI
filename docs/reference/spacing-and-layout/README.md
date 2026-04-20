# 02 Spacing and Layout

Use this folder when the task changes shell composition, spacing, density, grids, sidebars, drawers, or responsive page structure.

## Verified Against

- `apps/web-vite/app/app/globals.css`
- `apps/web-vite/app/app/(platform)/layout.tsx`
- `apps/web-vite/app/components/shared/layout/UniversalLayout.tsx`
- `apps/web-vite/app/components/shared/layout/RightSidebarDrawer.tsx`
- `apps/web-vite/app/components/shared/layout/__tests__/layout-spacing.test.tsx`

## Layout Rules That Are Actually Enforced

- Treat `4px` as the atomic spacing increment.
- Prefer `gap-*` for layout spacing. Do not use `space-x-*` or `space-y-*` in new UI.
- `UniversalLayout` is the standard shell for `admin`, `provider`, `facilities`, and `fulfillment`.
- Platform routes use a separate shell in `apps/web-vite/app/app/(platform)/layout.tsx`.

## Current Shell Measurements

| Concern | Live value | Source |
| --- | --- | --- |
| Content padding | `p-4` (`16px`) | `UniversalLayout.tsx` |
| Extra right content padding | `pr-16` (`64px`) | `UniversalLayout.tsx` |
| Sidebar width, expanded | `200px` | sidebar config and shell usage |
| Sidebar width, collapsed | `64px` | sidebar config and shell usage |
| Right rail width | `w-12` (`48px`) | `RightSidebarDrawer.tsx` |
| Drawer panel width | `w-[480px]` | `RightSidebarDrawer.tsx` |
| Top nav height | `48px` | `globals.css` |
| Subnav height | `40px` | `globals.css` |
| Shared layout gap token | `--layout-content-gap = 16px` | `globals.css` |

## Important Drift To Remember

`apps/web-vite/app/config/index.ts` still exposes `UI_CONFIG.layout.rightSidebar.width = 384`, but the live shell drawer is `480px` wide. Use the shell implementation and [`../reference-map/layout-and-shell.md`](../reference-map/layout-and-shell.md) as the current truth until that config is aligned.

## Shell Behavior

| Shell | Current behavior |
| --- | --- |
| `UniversalLayout` | wraps tenant context, command palette, sidebar provider, top nav, and optional right drawer |
| admin/provider | render the shared right drawer |
| facilities/fulfillment | use `UniversalLayout` but do not currently render the shared right drawer |
| `/schedule` and `/provider/schedule` | switch the main area to `overflow-hidden` |
| platform | uses its own sidebar shell, not `UniversalLayout` |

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
- If a route is platform-owned, do not describe it as a `UniversalLayout` persona page.
- If a flex or grid stack uses `space-*`, rewrite it to `gap-*`.

## Related Docs

- [`../reference-map/layout-and-shell.md`](../reference-map/layout-and-shell.md)
- [`../screen-specs/README.md`](../screen-specs/README.md)
- [`../screen-specs/admin/components/right-sidebar.md`](../screen-specs/admin/components/right-sidebar.md)
- [`../08-design-system-quick-reference.md`](../08-design-system-quick-reference.md)
