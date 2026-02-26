# Architecture: Base UI Migration
Last Updated: 2026-02-26


## Current State

```
UI Components
├── Base UI Components ✅
│   ├── avatar.tsx
│   ├── dialog.tsx
│   ├── select.tsx
│   ├── separator.tsx
│   └── tabs.tsx
├── Radix UI Components ⬜
│   ├── breadcrumb.tsx (uses radix-ui Slot)
│   └── tooltip.tsx (uses radix-ui Tooltip)
└── Custom Components
    ├── button.tsx
    ├── card.tsx
    └── ...etc
```

## Target State

```
UI Components
├── Base UI Components
│   ├── avatar.tsx
│   ├── dialog.tsx
│   ├── select.tsx
│   ├── separator.tsx
│   ├── tabs.tsx
│   ├── tooltip.tsx (migrated)
│   └── breadcrumb.tsx (migrated to custom)
└── Custom Components
    ├── button.tsx
    ├── card.tsx
    └── ...etc
```

## Migration Plan

### 1. Tooltip Migration

**From:**
```tsx
import { Tooltip as TooltipPrimitive } from "radix-ui"
```

**To:**
```tsx
import { Tooltip as TooltipPrimitive } from "@base-ui-components/react"
```

**Changes Required:**
- Import path update
- API is compatible (Provider, Root, Trigger, Content, Portal, Arrow)
- CSS classes remain the same

### 2. Breadcrumb Migration

**From:**
```tsx
import { Slot } from "radix-ui"
// ...
const Comp = asChild ? Slot.Root : "a"
```

**To:**
```tsx
import { Slot } from "@base-ui-components/react"
// ...
const Comp = asChild ? Slot : "a"
```

**Changes Required:**
- Import path update
- `Slot.Root` becomes `Slot`
- API is otherwise compatible

## Technical Considerations

### Slot Component Pattern

Base UI Slot works identically to Radix Slot:
- `asChild` prop enables child composition
- Props forwarding works the same
- Event handlers are composed

### Tooltip Pattern

Base UI Tooltip has same structure:
- `Tooltip.Provider` - Context provider
- `Tooltip.Root` - State management
- `Tooltip.Trigger` - Hover target
- `Tooltip.Content` - Popup content
- `Tooltip.Portal` - Portal rendering
- `Tooltip.Arrow` - Arrow indicator

## File Changes

| File | Change Type | Lines |
|------|-------------|-------|
| `breadcrumb.tsx` | Import update | 1 line |
| `tooltip.tsx` | Import update | 1 line |

## Testing Strategy

1. **Unit Tests**: Verify component renders without errors
2. **Type Check**: `bun run typecheck`
3. **Visual Tests**: Manual verification in browser
4. **Integration**: Check usage in existing pages

## Rollback Plan

If issues arise:
1. Revert file changes
2. Restore `radix-ui` import
3. Re-install dependency if removed

