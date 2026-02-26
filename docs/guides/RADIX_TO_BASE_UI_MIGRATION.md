# Radix UI to Base UI Migration Guide
Last Updated: 2026-02-26


> **Migration Date**: February 23, 2026  
> **Status**: In Progress

## Overview

Migrating from `@radix-ui/react-*` to `@base-ui-components/react` (Base UI).

Base UI is the next-generation headless UI library from the creators of Radix UI and MUI, designed for React 19 with better performance and modern patterns.

---

## Why Migrate?

| Radix UI | Base UI |
|----------|---------|
| Separate packages per component | Single comprehensive package |
| React 18 optimized | React 19 native |
| Good accessibility | Enhanced accessibility |
| Stable | Active development, modern patterns |

---

## Component Mapping

| Radix UI | Base UI Equivalent | Status |
|----------|-------------------|--------|
| `@radix-ui/react-avatar` | `Avatar` | ✅ Available |
| `@radix-ui/react-dialog` | `Dialog` | ✅ Available |
| `@radix-ui/react-label` | `Label` | ✅ Available |
| `@radix-ui/react-select` | `Select` | ✅ Available |
| `@radix-ui/react-separator` | `Separator` | ✅ Available |
| `@radix-ui/react-slot` | `Slot` | ✅ Available |
| `@radix-ui/react-tabs` | `Tabs` | ✅ Available |

---

## Migration Steps

### 1. Update Dependencies

```bash
# Remove Radix UI
bun remove @radix-ui/react-avatar @radix-ui/react-dialog @radix-ui/react-label @radix-ui/react-select @radix-ui/react-separator @radix-ui/react-slot @radix-ui/react-tabs radix-ui

# Install Base UI
bun add @base-ui-components/react
```

### 2. Update Imports

**Before (Radix UI):**
```tsx
import * as Avatar from '@radix-ui/react-avatar';
import * as Dialog from '@radix-ui/react-dialog';
import * as Select from '@radix-ui/react-select';
```

**After (Base UI):**
```tsx
import { Avatar, Dialog, Select } from '@base-ui-components/react';
```

### 3. Component Changes

#### Avatar

**Before:**
```tsx
<Avatar.Root>
  <Avatar.Image src={src} alt={alt} />
  <Avatar.Fallback>{fallback}</Avatar.Fallback>
</Avatar.Root>
```

**After:**
```tsx
<Avatar.Root>
  <Avatar.Image src={src} alt={alt} />
  <Avatar.Fallback>{fallback}</Avatar.Fallback>
</Avatar.Root>
```

#### Dialog

**Before:**
```tsx
<Dialog.Root>
  <Dialog.Trigger>Open</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Overlay />
    <Dialog.Content>
      <Dialog.Title>Title</Dialog.Title>
      <Dialog.Description>Description</Dialog.Description>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
```

**After:**
```tsx
<Dialog.Root>
  <Dialog.Trigger>Open</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Backdrop />
    <Dialog.Popup>
      <Dialog.Title>Title</Dialog.Title>
      <Dialog.Description>Description</Dialog.Description>
    </Dialog.Popup>
  </Dialog.Portal>
</Dialog.Root>
```

> Note: `Dialog.Content` → `Dialog.Popup`, `Dialog.Overlay` → `Dialog.Backdrop`

#### Select

**Before:**
```tsx
<Select.Root>
  <Select.Trigger>
    <Select.Value />
    <Select.Icon />
  </Select.Trigger>
  <Select.Portal>
    <Select.Content>
      <Select.Viewport>
        <Select.Item value="1">
          <Select.ItemText>Item 1</Select.ItemText>
          <Select.ItemIndicator />
        </Select.Item>
      </Select.Viewport>
    </Select.Content>
  </Select.Portal>
</Select.Root>
```

**After:**
```tsx
<Select.Root>
  <Select.Trigger>
    <Select.Value />
  </Select.Trigger>
  <Select.Portal>
    <Select.Positioner>
      <Select.Popup>
        <Select.Item value="1">
          <Select.ItemText>Item 1</Select.ItemText>
          <Select.ItemIndicator />
        </Select.Item>
      </Select.Popup>
    </Select.Positioner>
  </Select.Portal>
</Select.Root>
```

---

## Breaking Changes

### Dialog
- `Dialog.Overlay` → `Dialog.Backdrop`
- `Dialog.Content` → `Dialog.Popup`

### Select
- `Select.Content` + `Select.Viewport` → `Select.Positioner` + `Select.Popup`
- `Select.Icon` no longer needed (add custom icon)

### Tabs
- `Tabs.Trigger` → `Tab` (simpler API)
- `Tabs.Content` → `TabPanel`

---

## Files to Update

```
apps/web/src/components/ui/
├── avatar.tsx        # Update imports
├── dialog.tsx        # Update imports + component names
├── dropdown-menu.tsx # Update imports
├── label.tsx         # Update imports
├── select.tsx        # Update imports + structure
├── separator.tsx     # Update imports
├── tabs.tsx          # Update imports
└── ...
```

---

## Testing Checklist

- [ ] All components render correctly
- [ ] Keyboard navigation works
- [ ] Screen reader compatibility maintained
- [ ] Styling unchanged (Tailwind classes)
- [ ] No console errors

---

## Resources

- [Base UI Documentation](https://base-ui.com/react/overview/quick-start)
- [Component API Reference](https://base-ui.com/react/components/dialog)
- [Migration from Radix](https://base-ui.com/react/overview/migration)

