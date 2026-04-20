---
name: coss-ui-ux
description: Use when implementing or restyling frontend UI with COSS-style components built on Base UI/shadcn patterns, especially for forms, sheets, selects, loading states, and token-consistent UX.
---

# COSS UI UX
Last Updated: 2026-03-03

Build UI by composing existing `apps/web-vite/app/components/ui` primitives first, then style with project tokens.

Reference catalog for official COSS docs:
- `references/coss-ui-catalog.md`

## When To Use

- User asks for "coss ui", "base ui", "shadcn style", or token-consistent UX.
- UI work includes forms, input addons, sheets/flyouts, dropdown/select, loading states.
- Existing screens drift from component conventions and need normalization.

Do not use this skill for backend-only work.

## Core Rules

1. Reuse existing UI primitives before creating new markup.
2. Prefer Base UI wrappers from `components/ui/*` over raw HTML controls.
3. Keep radius, spacing, and sizing token-aligned (`rounded-md`, `h-10`, `px-3/4` unless explicitly overridden).
4. Keep interactions accessible: label all controls, keyboard reachable, visible focus states.
5. Add loading and empty states using shared primitives (`Skeleton`, existing Empty patterns).

## Component Mapping

Available primitives in `apps/web-vite/app/components/ui/`:

| Need | Component(s) |
|------|-------------|
| Input with icon/addon | `InputGroup`, `InputGroupInput`, `InputGroupAddon`, `InputGroupText`, `InputGroupButton`, `InputGroupTextarea` |
| Plain input | `Input` |
| Textarea | `Textarea` |
| Select dropdown | `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem` |
| Autocomplete/search | `Autocomplete`, `Combobox`, `Command` |
| Side flyout | `Sheet`, `SheetTrigger`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetFooter`, `SheetClose` |
| Modal dialog | `Dialog` |
| Toast notifications | `sonner` |
| Data table | `Table` |
| Tabs | `Tabs` (also `simple-tabs-with-underline-and-bold-font`) |
| Navigation breadcrumb | `Breadcrumb` |
| Loading placeholders | `Skeleton` |
| Actions | `Button` |
| Field labels | `Label` |
| Cards | `Card` |
| Avatars | `Avatar` |
| Badges | `Badge` |
| Date picking | `Calendar` |
| Tooltips | `Tooltip`, `Popover` |
| Menus | `Menu` |
| Dividers | `Separator` |
| Scrollable areas | `ScrollArea` |
| Dashboard layouts | `BentoGrid` |

Icons use **Phosphor** via a local barrel re-export at `@/components/icons/phosphor`. Always import from the barrel, never directly from `@phosphor-icons/react`. Lucide is fully deprecated — do not re-introduce it.

## Implementation Workflow

1. Read target screen, `apps/web-vite/app/components/ui`, and `references/coss-ui-catalog.md`.
2. Replace raw controls with mapped primitives.
3. Use token classes for consistency:
   - Controls: `h-10 rounded-md`
   - Form spacing: `space-y-1.5`, grid gaps `gap-4`
   - Containers: border + subtle surface (`bg-background`, `bg-popover`, `border-border`)
4. Wire loading UX:
   - Disable submit actions during requests
   - Show skeleton hints or placeholders when waiting
5. Verify behavior on desktop and mobile breakpoints.

## Guardrails

- Do not introduce a new visual language when shared primitives already exist.
- Do not hardcode one-off palettes if semantic tokens exist.
- Avoid pill-heavy or overly rounded controls unless requested.
- Do not bypass `Label` + control associations.
- Use `dark:` Tailwind variants for dark mode — semantic tokens (`bg-background`, `text-foreground`) handle most cases but verify contrast in both modes.
- Shared layout components live in `apps/web-vite/app/components/shared/layout/` (e.g., `TopNavBar.tsx`) — check there before building layout-level components from scratch.

## Verification

Run before claiming done:

```bash
pnpm nx run web:typecheck
pnpm --dir apps/web exec eslint <changed-files>
```
