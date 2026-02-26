# Requirements: Base UI Migration
Last Updated: 2026-02-26


## Overview

Standardize all UI components on Base UI (`@base-ui-components/react`) and remove any direct dependencies on Radix UI primitives.

## Goals

1. **Consistency**: All primitive UI components use Base UI
2. **Maintainability**: Single source of truth for UI primitives
3. **Performance**: Leverage Base UI's optimized React 19 implementation
4. **Bundle Size**: Remove duplicate/unused primitive libraries

## Component Inventory

### Already Using Base UI ✅
- `avatar.tsx` - `@base-ui-components/react/Avatar`
- `dialog.tsx` - `@base-ui-components/react/Dialog`
- `select.tsx` - `@base-ui-components/react/Select`
- `separator.tsx` - `@base-ui-components/react/Separator`
- `tabs.tsx` - `@base-ui-components/react/Tabs`

### Needs Migration ⬜
- `breadcrumb.tsx` - Uses `radix-ui` Slot for `asChild` pattern
- `tooltip.tsx` - Uses `radix-ui` Tooltip primitive

### Custom Components (No Changes Needed)
- `button.tsx` - Custom with CVA
- `badge.tsx` - Custom with CVA
- `card.tsx` - Pure Tailwind
- `input.tsx` - Native HTML
- `label.tsx` - Native HTML
- `table.tsx` - Native HTML
- `skeleton.tsx` - Pure Tailwind
- `command.tsx` - Uses `cmdk` (acceptable, uses Radix internally)
- `sonner.tsx` - Uses `sonner` library

## Technical Requirements

1. **Tooltip Migration**
   - Replace `radix-ui` Tooltip with `@base-ui-components/react/Tooltip`
   - Maintain current styling and behavior
   - Support `delayDuration` prop
   - Support `sideOffset` prop
   - Maintain animation classes

2. **Breadcrumb Migration**
   - Replace `radix-ui` Slot with native React approach or custom implementation
   - Maintain `asChild` functionality for `BreadcrumbLink`
   - Support all current props and styling

## Non-Goals

- Not changing component APIs (keep backward compatible)
- Not modifying styling unless necessary for Base UI compatibility
- Not touching transitive dependencies (cmdk, expo-router internal usage)

## Success Criteria

- [ ] No imports from `radix-ui` package in `apps/web/src/components/ui/`
- [ ] All UI components render correctly
- [ ] Tooltip functionality preserved (hover, delay, positioning)
- [ ] Breadcrumb functionality preserved (asChild, navigation)
- [ ] No visual regressions
- [ ] TypeScript compilation passes

