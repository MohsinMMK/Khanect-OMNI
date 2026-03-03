---
name: coss-ui-ux
description: Use when implementing or restyling frontend UI with COSS-style components built on Base UI/shadcn patterns, especially for forms, sheets, selects, loading states, and token-consistent UX.
---

# COSS UI UX
Last Updated: 2026-03-03

Build UI by composing existing `apps/web/src/components/ui` primitives first, then style with project tokens.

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

- Input with icon/addon: `InputGroup`, `InputGroupInput`, `InputGroupAddon`, `InputGroupText`
- Plain input: `Input`
- Select dropdown: `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`
- Side flyout: `Sheet`, `SheetPopup`, `SheetHeader`, `SheetPanel`, `SheetFooter`
- Loading placeholders: `Skeleton`
- Actions: `Button`
- Field labels: `Label`

## Implementation Workflow

1. Read target screen, `apps/web/src/components/ui`, and `references/coss-ui-catalog.md`.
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

## Verification

Run before claiming done:

```bash
pnpm nx run web:typecheck
pnpm --dir apps/web exec eslint <changed-files>
```
