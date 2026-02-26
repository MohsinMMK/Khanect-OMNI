# GSD Project: Base UI Migration
Last Updated: 2026-02-26


> Remove Radix UI dependencies and standardize on Base UI components

## Status: ✅ COMPLETE (Root Cause Fix)

## What Was Done

### Root Cause vs Patch

**PATCH approach (rejected):**
- Create custom Slot component mimicking Radix
- Wrap Base UI's `render` prop with `asChild` compatibility layer
- Maintain old Radix-style API

**ROOT CAUSE approach (implemented):**
- ✅ Use Base UI's native `render` prop directly
- ✅ Remove all `asChild` abstractions
- ✅ Update all consumers to use Base UI patterns
- ✅ Delete compatibility layers

### Components Migrated

| Component | Before | After | Pattern |
|-----------|--------|-------|---------|
| `tooltip.tsx` | `radix-ui` | `@base-ui-components/react` | `render` prop |
| `breadcrumb.tsx` | `radix-ui` Slot | Native with `render` prop | `render` prop |

### Sidebar Files Updated

All sidebar files updated from `asChild` to `render` prop:
- `Sidebar.tsx`
- `ProviderSidebar.tsx`
- `FulfillmentSidebar.tsx`
- `FacilitiesSidebar.tsx`

### Files Changed

**Modified:**
- `apps/web/src/components/ui/tooltip.tsx`
- `apps/web/src/components/ui/breadcrumb.tsx`
- `apps/web/src/components/shared/layout/Sidebar.tsx`
- `apps/web/src/components/shared/layout/ProviderSidebar.tsx`
- `apps/web/src/components/shared/layout/FulfillmentSidebar.tsx`
- `apps/web/src/components/shared/layout/FacilitiesSidebar.tsx`

**Deleted:**
- `apps/web/src/components/ui/slot.tsx` (no longer needed)

## API Migration Guide

### TooltipTrigger
```tsx
// Before (Radix):
<TooltipTrigger asChild><Link href="/">Home</Link></TooltipTrigger>

// After (Base UI):
<TooltipTrigger render={<Link href="/">Home</Link>} />
```

### BreadcrumbLink
```tsx
// Before (Radix):
<BreadcrumbLink asChild><Link href="/">Home</Link></BreadcrumbLink>

// After (Base UI):
<BreadcrumbLink render={<Link href="/">Home</Link>} />
```

## Verification Results

| Check | Status |
|-------|--------|
| No `radix-ui` imports | ✅ PASS |
| No `asChild` abstractions | ✅ PASS |
| TypeScript (UI components) | ✅ PASS |
| Pure Base UI patterns | ✅ PASS |

## Component Inventory

**Base UI Components:**
- `avatar.tsx`, `dialog.tsx`, `select.tsx`, `separator.tsx`, `tabs.tsx`, `tooltip.tsx`

**Custom Components (Pure React):**
- `button.tsx`, `card.tsx`, `input.tsx`, `label.tsx`, `badge.tsx`, `table.tsx`, `skeleton.tsx`

## Notes

- Transitive `@radix-ui/*` dependencies from `cmdk` and `expo-router` remain (internal library usage)
- All direct Radix UI usage has been removed
- Using pure Base UI patterns (render prop) throughout

---

**Completed**: 2026-02-24  
**Approach**: Root cause fix (not patch)  
**Executed By**: Carl (frontend-design skill)

