# Radix UI to Base UI Migration Guide
Last Updated: 2026-03-07

> **Migration Window:** February-March 2026  
> **Status:** Web shared primitives migrated; icon compatibility layer active; Base UI API alignment ongoing

## Overview

`apps/web` has been moved from the older Radix-first shared UI layer to Base UI primitives, with the active design preset now defined in [`apps/web/components.json`](/D:/Khanect%20OMNI/apps/web/components.json):

| Setting | Value |
| --- | --- |
| `style` | `base-nova` |
| `baseColor` | `neutral` |
| `iconLibrary` | `phosphor` |
| `tailwind.cssVariables` | `true` |

The migration also introduced a Phosphor compatibility wrapper at [`apps/web/src/components/icons/phosphor.tsx`](/D:/Khanect%20OMNI/apps/web/src/components/icons/phosphor.tsx) so existing Lucide-style call sites can keep their names while rendering Phosphor icons.

## Current State

### Completed in `apps/web`:

- ✅ 27 shared UI primitives migrated from Radix patterns to Base UI implementations
- ✅ `textarea.tsx` added as a new shared primitive
- ✅ Layout font switched to Outfit in [`layout.tsx`](/D:/Khanect%20OMNI/apps/web/src/app/layout.tsx)
- ✅ Core theme tokens updated in [`globals.css`](/D:/Khanect%20OMNI/apps/web/src/app/globals.css)
- ✅ Source imports in `apps/web/src` no longer import `lucide-react` directly
- ✅ Regression coverage added in [`icon-migration.test.ts`](/D:/Khanect%20OMNI/apps/web/src/test/icon-migration.test.ts)

### Still in progress:

- ⚠️ Base UI API alignment causing some typecheck failures
- ⚠️ `lucide-react` dependency cleanup pending downstream verification

## Migrated Components (27 total)

| Component | Base | Notes |
| --- | --- | --- |
| `autocomplete.tsx` | Base UI | New addition |
| `avatar.tsx` | Base UI | With fallback |
| `badge.tsx` | Base UI | CVA variants |
| `breadcrumb.tsx` | Base UI | Navigation |
| `button.tsx` | Base UI | Full variant suite |
| `calendar.tsx` | Base UI | Date display |
| `card.tsx` | Base UI | Compound pattern |
| `combobox.tsx` | Base UI | New addition |
| `command.tsx` | Base UI | Command palette |
| `dialog.tsx` | Base UI | API changed |
| `input.tsx` | Base UI | With validation |
| `input-group.tsx` | Base UI | Addons support |
| `label.tsx` | Base UI | Form labels |
| `menu.tsx` | Base UI | Dropdowns |
| `popover.tsx` | Base UI | Floating |
| `scroll-area.tsx` | Base UI | Custom scroll |
| `select.tsx` | Base UI | API changed |
| `separator.tsx` | Base UI | Dividers |
| `sheet.tsx` | Base UI | Side panels |
| `skeleton.tsx` | Base UI | Loading |
| `sonner.tsx` | Base UI | Toasts |
| `table.tsx` | Base UI | Data tables |
| `tabs.tsx` | Base UI | API changed |
| `textarea.tsx` | Base UI | Multi-line |
| `tooltip.tsx` | Base UI | Hover info |
| `bento-grid.tsx` | Custom | Dashboard |
| `simple-tabs-with-underline-and-bold-font.tsx` | Custom | Alternative tabs |

## Notable Base UI API Changes

### Dialog

```tsx
// Before (Radix)
<Dialog.Overlay />
<Dialog.Content />

// After (Base UI)
<Dialog.Backdrop />
<Dialog.Popup />
```

### Select

```tsx
// Before (Radix)
<Select.Content>
  <Select.Viewport>
    <Select.Item />
  </Select.Viewport>
</Select.Content>

// After (Base UI)
<Select.Positioner>
  <Select.Popup>
    <Select.Item />
  </Select.Popup>
</Select.Positioner>
```

**Handler changes:**
- Selection handlers now accept `string | null` instead of `string`

### Tabs

Trigger/content APIs differ from Radix. Prefer wrapped local components rather than raw Base UI in feature code.

## Migration Patterns

### 1. Replace Radix wrappers with Base UI wrappers

Use `@base-ui-components/react` for headless primitives and keep project styling in local wrappers under `apps/web/src/components/ui`.

### 2. Keep app call sites stable during icon migration

Instead of rewriting every icon usage to raw Phosphor imports, route app imports through the compatibility module:

```tsx
// Correct
import { ChevronDownIcon, CheckIcon } from "@/components/icons/phosphor";

// Incorrect (old)
import { ChevronDown, Check } from "lucide-react";
```

This preserves existing names such as `ChevronDownIcon`, `RefreshCw`, and `LucideIcon` while rendering Phosphor icons.

### 3. Verify the migration at the source boundary

Use the regression test to ensure no direct `lucide-react` imports re-enter `apps/web/src`:

```bash
pnpm --dir apps/web exec vitest run src/test/icon-migration.test.ts
```

### 4. Update component imports

```tsx
// Before (Radix)
import * as Dialog from "@radix-ui/react-dialog";

// After (Base UI)
import { Dialog } from "@base-ui-components/react/dialog";
// Or use local wrapper:
import { Dialog } from "@/components/ui/dialog";
```

## CSS Variables

Base UI uses CSS custom properties for theming. Key variables:

```css
:root {
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --card: oklch(1 0 0);
  --border: oklch(0.922 0 0);
  --primary: oklch(0.51 0.16 163);
  /* ... see globals.css for complete list */
}
```

## Verification Checklist

- [x] Shared UI wrappers compile structurally after Base UI migration
- [x] `apps/web/src` no longer imports `lucide-react` directly
- [x] Design preset reflects Base UI + Nova + Neutral + Phosphor + Outfit
- [ ] Full `apps/web` typecheck passes
- [ ] Unused transition dependencies removed from manifests

## Troubleshooting

### Type errors with Select

**Problem:** Select onValueChange expects `string | null`

**Solution:** Update handlers to accept null:

```tsx
// Before
onValueChange={(value: string) => setValue(value)}

// After
onValueChange={(value: string | null) => setValue(value ?? "")}
```

### Dialog not rendering

**Problem:** Dialog content not appearing

**Solution:** Use new Base UI component names:

```tsx
// Ensure you're using
<Dialog.Backdrop />  // not Dialog.Overlay
<Dialog.Popup />     // not Dialog.Content
```

### Icon imports failing

**Problem:** Icons not found or wrong appearance

**Solution:** Check import source:

```tsx
// Verify this import path
import { IconName } from "@/components/icons/phosphor";
```

## Resources

- [Base UI Documentation](https://base-ui.com/react/overview/quick-start)
- [Base UI Migration Guide](https://base-ui.com/react/overview/migration)
- [Project Components](/D:/Khanect%20OMNI/apps/web/src/components/ui/)
- [Icon Wrapper](/D:/Khanect%20OMNI/apps/web/src/components/icons/phosphor.tsx)
- [Regression Test](/D:/Khanect%20OMNI/apps/web/src/test/icon-migration.test.ts)
