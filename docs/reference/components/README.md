# 04 Components and Patterns

Use this folder when the task is about reusable UI primitives, forms, cards, overlays, tables, badges, or shared component composition.

## Verified Against

- `apps/web/components.json`
- `apps/web-vite/app/components/ui/`
- `apps/web-vite/app/components/ui/button.tsx`
- `apps/web-vite/app/components/ui/card.tsx`
- `apps/web-vite/app/components/ui/field.tsx`
- `apps/web-vite/app/components/icons/phosphor.tsx`

## Current Inventory

`apps/web-vite/app/components/ui/` currently contains `39` files, including helper and test files. The main production primitives cover:

- form inputs: `input`, `textarea`, `select`, `checkbox`, `combobox`, `autocomplete`, `field`
- feedback and overlays: `alert`, `dialog`, `sheet`, `popover`, `tooltip`, `sonner`, `skeleton`
- data display: `card`, `table`, `badge`, `avatar`, `progress`, `responsive-chart-container`, `bento-grid`
- navigation and structure: `sidebar`, `tabs`, `breadcrumb`, `command`, `scroll-area`, `separator`

## Composition Rules

- Build from tokens upward. Components should consume the shared color and spacing system rather than defining their own.
- Prefer composition over prop explosion.
- Use `cn()` for conditional class assembly.
- Use built-in button, card, field, select, dialog, and sheet primitives before inventing new wrappers.

## Form Composition

The current shared form stack is `field.tsx`.

| Need | Use |
| --- | --- |
| form section wrapper | `FieldGroup` or `FieldSet` |
| one field row | `Field` |
| label | `FieldLabel` |
| helper text | `FieldDescription` |
| validation output | `FieldError` |

For new form docs, point to `field.tsx` before writing custom layout advice.

## Card and Surface Composition

- Use the shared `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, and `CardFooter` composition.
- Keep shell, content, and state treatment separate.
- Screen-specific shells such as the right drawer, admin sidebar, or platform sidebar belong in `screen-specs/`, not in this primitive inventory.

## Icon Contract

Import icons from `@/components/icons/phosphor`, not directly from `lucide-react`.

That wrapper preserves Lucide-style call sites while rendering the repo-standard Phosphor icon set configured in `components.json`.

## Common Checks

- If a reusable component uses hex colors or raw palette classes, it is off-contract.
- If a component only exists to restyle a built-in primitive, delete the abstraction pressure before adding more props.
- If a doc links a screen-level shell from this folder, move that link into `screen-specs/` or `reference-map/`.

## Related Docs

- [`../10-shadcn-compliance.md`](../10-shadcn-compliance.md)
- [`../screen-specs/admin/components/right-sidebar.md`](../screen-specs/admin/components/right-sidebar.md)
- [`../screen-specs/admin/components/left-sidebar.md`](../screen-specs/admin/components/left-sidebar.md)
- [`../screen-specs/admin/settings.md`](../screen-specs/admin/settings.md)
