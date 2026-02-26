# Frontend Execution: Base UI Migration
Last Updated: 2026-02-26


> Skill: frontend-design | Worktree: `.carl/contexts/web-app`

## Pre-Execution Checklist

- [x] GSD Plan phase approved
- [x] Component inventory completed
- [x] Migration patterns identified
- [x] Testing strategy defined

## Execution Steps

### 1. Tooltip Migration ✅

```
[x] Update import from "radix-ui" to "@base-ui-components/react"
[x] Replace Content with Positioner + Popup (Base UI pattern)
[x] Update Provider (remove forwardRef, it's a context provider)
[x] Remove custom asChild - use native render prop
[x] Update all sidebar files to use render prop
[x] Verify Portal API compatibility
[x] Verify Arrow API compatibility
```

**Changes Made:**
- `TooltipContent` now uses `Positioner` + `Popup` (Base UI structure)
- `TooltipProvider` simplified (no forwardRef needed)
- `TooltipTrigger` exposes native `render` prop from Base UI
- Removed custom `asChild` abstraction - now using pure Base UI patterns

### 2. Breadcrumb Migration ✅

```
[x] Remove import from "radix-ui"
[x] Delete custom Slot component (not needed)
[x] Implement render prop pattern (Base UI style)
[x] Update BreadcrumbLink to accept render prop
[x] Verify prop merging works correctly
```

**Changes Made:**
- `BreadcrumbLink` now uses Base UI's `render` prop pattern
- Custom Slot component removed
- No more Radix-style `asChild` - pure `render` prop

### 3. Sidebar Updates ✅

Updated 4 files to use `render` prop instead of `asChild`:
- `Sidebar.tsx` (3 instances)
- `ProviderSidebar.tsx` (4 instances)
- `FulfillmentSidebar.tsx` (4 instances)
- `FacilitiesSidebar.tsx` (4 instances)

Example change:
```tsx
// Before (Radix pattern):
<TooltipTrigger asChild>{link}</TooltipTrigger>

// After (Base UI pattern):
<TooltipTrigger render={link} />
```

### 4. Type Checking ✅

```
[x] Run TypeScript compiler
[x] Fix BreadcrumbLink render.props type
[x] Fix TooltipProvider type
[x] Verify no UI component errors
```

## Files Changed

| File | Change |
|------|--------|
| `tooltip.tsx` | Migrated to pure Base UI (Positioner+Popup, render prop) |
| `breadcrumb.tsx` | Migrated to render prop pattern |
| `Sidebar.tsx` | Updated to use render prop |
| `ProviderSidebar.tsx` | Updated to use render prop |
| `FulfillmentSidebar.tsx` | Updated to use render prop |
| `FacilitiesSidebar.tsx` | Updated to use render prop |

**Deleted:**
- `slot.tsx` (custom Slot no longer needed)

## Progress Log

### 2026-02-24 - Root Cause Fix

**Initial approach (PATCH):**
- Created custom Slot component to maintain Radix `asChild` API
- Added `asChild` wrapper around Base UI's `render` prop

**Correct approach (ROOT CAUSE FIX):**
- Removed all `asChild` abstractions
- Using Base UI's native `render` prop directly
- Deleted custom Slot component
- Updated all consumers to use Base UI patterns

### Component Status

| Component | Status | Pattern |
|-----------|--------|---------|
| tooltip.tsx | ✅ Migrated | Pure Base UI (render prop) |
| breadcrumb.tsx | ✅ Migrated | Pure Base UI (render prop) |
| Sidebar.tsx | ✅ Updated | render prop |
| ProviderSidebar.tsx | ✅ Updated | render prop |
| FulfillmentSidebar.tsx | ✅ Updated | render prop |
| FacilitiesSidebar.tsx | ✅ Updated | render prop |

## API Changes (Breaking)

### TooltipTrigger
```tsx
// OLD (Radix pattern):
<TooltipTrigger asChild><Link href="/">Home</Link></TooltipTrigger>

// NEW (Base UI pattern):
<TooltipTrigger render={<Link href="/">Home</Link>} />
```

### BreadcrumbLink
```tsx
// OLD (Radix pattern):
<BreadcrumbLink asChild><Link href="/">Home</Link></BreadcrumbLink>

// NEW (Base UI pattern):
<BreadcrumbLink render={<Link href="/">Home</Link>} />
```

## Exit Gates

| Gate | Status | Notes |
|------|--------|-------|
| No radix-ui imports | ✅ | All migrated |
| No custom asChild abstractions | ✅ | Using native render prop |
| TypeScript passes (UI) | ✅ | No component errors |
| Proper Base UI patterns | ✅ | Using render prop natively |

## Output

- **Commit Hash**: `_______`
- **Files Changed**: 6 files modified, 1 deleted
- **Type Check**: ✅ PASS (UI components)
- **Pattern**: Pure Base UI (not patched)

---

**Next**: Proceed to GSD Verify phase

