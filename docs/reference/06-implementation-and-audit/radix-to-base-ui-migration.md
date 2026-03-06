# Radix UI to Base UI Migration Guide
Last Updated: 2026-03-07

> **Migration Window**: February-March 2026
> **Status**: Web shared primitives migrated; icon compatibility layer active

## Overview

`apps/web` has been moved from the older Radix-first shared UI layer to Base UI primitives, with the active design preset now defined in [`apps/web/components.json`](/D:/Khanect%20OMNI/apps/web/components.json):

- `style`: `nova`
- `baseColor`: `neutral`
- `theme`: `emerald`
- `iconLibrary`: `phosphor`
- `font`: `DM Sans`
- `radius`: `small`

The migration also introduced a Phosphor compatibility wrapper at [`apps/web/src/components/icons/phosphor.tsx`](/D:/Khanect%20OMNI/apps/web/src/components/icons/phosphor.tsx) so existing Lucide-style call sites can keep their names while rendering Phosphor icons.

## Current State

Completed in `apps/web`:

- 22 shared UI primitives migrated from Radix patterns to Base UI implementations.
- `textarea.tsx` added as a new shared primitive.
- Layout font switched from Geist to DM Sans in [`layout.tsx`](/D:/Khanect%20OMNI/apps/web/src/app/layout.tsx).
- Core theme tokens updated to the Emerald preset in [`globals.css`](/D:/Khanect%20OMNI/apps/web/src/app/globals.css).
- Source imports in `apps/web/src` no longer import `lucide-react` directly.
- Regression coverage added in [`icon-migration.test.ts`](/D:/Khanect%20OMNI/apps/web/src/test/icon-migration.test.ts).

Still follow up separately:

- Remove the now-unused `lucide-react` manifest dependency once downstream checks are clean.
- Finish the broader Base UI API alignment work that still causes current `apps/web` typecheck failures.

## Shared Primitive Coverage

The migrated shared layer now includes Base UI-backed wrappers for:

- avatar
- badge
- breadcrumb
- button
- calendar
- combobox
- command
- dialog
- input / input-group
- label
- popover
- scroll-area
- select
- separator
- sheet
- skeleton
- sonner
- table
- tabs
- tooltip
- textarea

## Migration Pattern

### 1. Replace Radix wrappers with Base UI wrappers

Use `@base-ui/react` or `@base-ui-components/react` for headless primitives and keep project styling in local wrappers under `apps/web/src/components/ui`.

### 2. Keep app call sites stable during icon migration

Instead of rewriting every icon usage to raw Phosphor imports, route app imports through the compatibility module:

```tsx
import { ChevronDownIcon, CheckIcon } from "@/components/icons/phosphor";
```

This preserves existing names such as `ChevronDownIcon`, `RefreshCw`, and `LucideIcon` while rendering Phosphor icons.

### 3. Verify the migration at the source boundary

Use the regression test to ensure no direct `lucide-react` imports re-enter `apps/web/src`:

```bash
pnpm --dir apps/web exec vitest run src/test/icon-migration.test.ts
```

## Notable Base UI API Changes

### Dialog

- `Dialog.Overlay` -> `Dialog.Backdrop`
- `Dialog.Content` -> `Dialog.Popup`

### Select

- `Select.Content` / `Select.Viewport` -> `Select.Positioner` / `Select.Popup`
- selection handlers now accept `string | null`

### Tabs

- trigger/content APIs differ from Radix and should be wrapped locally rather than used raw in feature code

## Verification Checklist

- [x] Shared UI wrappers compile structurally after Base UI migration
- [x] `apps/web/src` no longer imports `lucide-react` directly
- [x] Design preset reflects Base UI + Nova + Emerald + Phosphor + DM Sans + small radius
- [ ] Full `apps/web` typecheck passes
- [ ] Unused transition dependencies removed from manifests

## Resources

- [Base UI Documentation](https://base-ui.com/react/overview/quick-start)
- [Base UI Migration Guide](https://base-ui.com/react/overview/migration)
