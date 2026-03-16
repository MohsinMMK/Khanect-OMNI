# Left Sidebar Component Specification

> **File:** `src/components/shared/layout/Sidebar.tsx`  
> **Used By:** All personas via `UniversalLayout`  
> **Last Updated:** 2026-03-16

---

## Overview

The Left Sidebar is a fixed, collapsible navigation panel providing primary navigation with sectioned menu items, collapsible diamond logo toggle, and smooth GSAP-powered width animation.

---

## Component Structure

```
Sidebar (<aside>)
├── Logo / Brand + Toggle (pt-4 pb-6)
│   ├── [Collapsed] Diamond Button (click/hover → CaretRight)
│   ├── [Expanded] Diamond Logo + "Omni" text
│   └── [Expanded] SidebarSimple toggle button
├── Navigation (flex-1, overflow-y-auto)
│   ├── General Section
│   │   ├── Section Label
│   │   └── NavItem components
│   ├── Divider
│   └── Tools Section
│       ├── Section Label
│       └── NavItem components
└── Bottom Area
    ├── Settings + Sign Out grouped card
    └── Account card
```

---

## Layout Measurements

| Element | Expanded | Collapsed | Notes |
|---------|----------|-----------|-------|
| Sidebar Width | 200px | 64px | GSAP animated |
| Position | Static (flex) | Same | `shrink-0` |
| Height | `h-screen` | Same | Full viewport |
| Border | `border-r` | Same | Right border |
| Logo area | `px-4` | `px-1.5` | Tighter when collapsed |
| Logo padding | `pt-4 pb-6` | Same | Extra bottom spacing |
| Nav container | `px-2` | `px-1.5` | Tighter when collapsed |
| Nav items | full width | `w-9 mx-auto` | Centered when collapsed |
| Bottom area | `px-2` | `px-1.5` | Matches nav container |
| Icons | 18px | Same | Phosphor Icons |

---

## Collapse Toggle Behavior

### Expanded State

- `SidebarSimple` icon button to the right of logo
- Click collapses sidebar

### Collapsed State

- Diamond logo becomes expand button
- **Default:** Shows 3-diamond Omni logo
- **Hover:** Diamonds fade out, `CaretRight` fades in (200ms)
- **Click:** Expands sidebar

```tsx
<button className="group relative h-11 w-9 mx-auto">
  {/* Diamonds – fade out on hover */}
  <div className="absolute inset-0 group-hover:opacity-0 transition-opacity duration-200">
    {/* diamond spans */}
  </div>
  {/* Arrow – fade in on hover */}
  <CaretRight className="absolute opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
</button>
```

---

## GSAP Animation

```tsx
gsap.to(sidebarRef.current, {
  width: collapsed ? 64 : 200,
  duration: 0.35,
  ease: "power2.out",
  overwrite: "auto",
});
```

| Property | Value |
|----------|-------|
| Duration | 0.35s |
| Easing | `power2.out` |
| Overwrite | `auto` |

---

## Tooltips (Collapsed State)

When collapsed, all nav items show portal-based tooltips:

```tsx
<Tooltip>
  <TooltipTrigger asChild>{link}</TooltipTrigger>
  <TooltipContent side="right" sideOffset={12}>
    {label}
  </TooltipContent>
</Tooltip>
```

| Property | Value |
|----------|-------|
| Position | `side="right"` |
| Offset | `sideOffset={12}` |
| Style | Dark pill (`bg-foreground text-background`) |

---

## Navigation Items

### NavItem Component

```tsx
interface NavItemProps {
  href: string;
  label: string;
  icon: PhosphorIcon;
  collapsed: boolean;
  active: boolean;
}
```

### Active State

```tsx
active
  ? "bg-sidebar-accent text-sidebar-foreground"
  : "text-sidebar-foreground/55 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground"
```

### Active Route Detection

```typescript
const isActive = useCallback((href: string) => {
  if (href === "/dashboard") {
    return pathname === "/dashboard" || pathname === "/";
  }
  return pathname === href || pathname.startsWith(href + "/");
}, [pathname]);
```

---

## Section Labels

```tsx
<p className="px-3 text-xs font-semibold uppercase tracking-[0.12em] text-sidebar-foreground/55">
  General
</p>
```

- Hidden when collapsed (`h-0 opacity-0`)
- Uppercase with 0.12em letter-spacing
- 55% opacity foreground color

---

## Settings/Sign Out Grouped Card

```tsx
<div className={cn(
  "rounded-xl p-2",
  collapsed 
    ? "border-transparent bg-transparent" 
    : "border border-sidebar-border bg-sidebar-accent/40"
)}>
  {/* Settings & Sign Out items */}
</div>
```

---

## Color Tokens

| Token | Usage |
|-------|-------|
| `bg-sidebar` | Main sidebar background |
| `bg-sidebar-accent` | Active/hover item background |
| `text-sidebar-foreground` | Default text |
| `border-sidebar-border` | Borders and dividers |
| `bg-accent` | Diamond logo fills |
| `border-accent` | Diamond logo borders |

---

## State Management

- **No props** – fully self-contained
- `collapsed` initialized as `false` (hydration-safe)
- `localStorage` read in `useEffect` on mount
- Persisted on every toggle
- `useLayoutEffect` runs GSAP animation

---

## Dependencies

```typescript
import { useState, useRef, useLayoutEffect, useCallback, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import gsap from "gsap";
```

---

## Related Files

| File | Purpose |
|------|---------|
| `Sidebar.tsx` | Main admin sidebar |
| `SharedSidebar.tsx` | Shared sidebar logic |
| `sidebar-config.ts` | Navigation configuration |
| `ProviderSidebar.tsx` | Provider variant |
| `FacilitiesSidebar.tsx` | Facilities variant |
| `FulfillmentSidebar.tsx` | Fulfillment variant |

---

## Modification Checklist

- [ ] Maintain GSAP context cleanup in `useLayoutEffect`
- [ ] Keep diamond logo button fixed-size (`h-11 w-9`)
- [ ] Use `justify-center` for collapsed item centering
- [ ] Wrap collapsed items in `<Tooltip>`
- [ ] Ensure `TooltipProvider` in root layout
- [ ] Use `labelClasses()` helper for text animation
- [ ] Hide grouped card border/bg when collapsed
- [ ] Run `pnpm nx run web:build` to verify
