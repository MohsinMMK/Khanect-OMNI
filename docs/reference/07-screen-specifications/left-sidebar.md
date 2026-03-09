# Left Sidebar Component Documentation
Last Updated: 2026-03-10


> **File:** `src/components/shared/layout/Sidebar.tsx`
> **Used By:** `UniversalLayout` (via `persona="admin"`)
> **Last Updated:** March 2026

> **Note:** This component is now managed by `UniversalLayout`. See [UniversalLayout](../02-spacing-and-layout/README.md#universallayout) for usage.

---

## Overview

The Left Sidebar is a fixed, collapsible navigation panel. It provides primary navigation with sectioned menu items, a collapsible diamond logo toggle, and smooth GSAP-powered width animation.

**Key Features:**

- Collapsible design (200px ↔ 64px)
- GSAP-powered smooth width animation (`power2.out`, 0.35s)
- Diamond logo acts as expand button when collapsed (hover swaps to CaretRight arrow)
- Sectioned navigation (General / Tools)
- Active route highlighting with Phosphor Icons
- Portal-based tooltips (shadcn Tooltip) on collapsed icons
- Settings + Sign Out grouped card
- Account card at bottom
- Collapsed state persisted via `localStorage`
- Hydration-safe: initializes `false`, reads `localStorage` in `useEffect`

---

## Component Structure

```
Sidebar (<aside>, bg-sidebar, border-r, h-screen, overflow-hidden, shrink-0)
├── Logo / Brand + Toggle (pt-4 pb-6)
│   ├── [Collapsed] Diamond Button (click/hover → CaretRight expand arrow)
│   ├── [Expanded] Diamond Logo + "Omni" text
│   └── [Expanded] SidebarSimple toggle button
├── Navigation (flex-1, overflow-y-auto)
│   ├── General Section
│   │   ├── Section Label (conditionally rendered)
│   │   └── NavItem components (Dashboard, Schedule, etc.)
│   ├── Divider
│   └── Tools Section
│       ├── Section Label (conditionally rendered)
│       └── NavItem components (Chats, Billing, Documents)
└── Bottom Area
    ├── Settings + Sign Out grouped card (rounded-xl, border — hidden when collapsed)
    └── Account card (rounded-[10px], border)
```

---

## Architecture

### Extracted Components & Helpers

| Name | Type | Purpose |
|------|------|---------|
| `NavItem` | Component (outside `Sidebar`) | Standalone nav link with tooltip support. Prevents re-creation every render. |
| `labelClasses()` | Helper function | DRY helper for repeated label animation pattern (`max-w-0 opacity-0` ↔ `max-w-[200px] opacity-100`) |

### NavItem Props

```typescript
{
  href: string
  label: string
  icon: PhosphorIcon
  collapsed: boolean
  active: boolean
}
```

When `collapsed`, NavItem wraps the link in a shadcn `<Tooltip>` with `side="right"` and `sideOffset={12}`. When expanded, renders the link directly (no tooltip wrapper).

### labelClasses Helper

```typescript
function labelClasses(collapsed: boolean, ml = 'ml-3'): string
```

Returns animation classes for collapsible text labels. Used by NavItem, Settings, Sign Out, Account card, and logo text.

---

## Layout Measurements

| Element       | Expanded      | Collapsed        | Notes                               |
| ------------- | ------------- | ---------------- | ----------------------------------- |
| Sidebar Width | 200px         | 64px             | GSAP animated                       |
| Position      | Static (flex) | Same             | `shrink-0`, flex layout in UniversalLayout |
| Height        | `h-screen`    | Same             | Full viewport height                |
| Border        | `border-r`    | Same             | Right border only                   |
| Logo area     | `px-4`        | `px-1.5`         | Matches nav container when collapsed|
| Logo padding  | `pt-4 pb-6`   | Same             | Extra bottom spacing below logo     |
| Nav container | `px-2`        | `px-1.5`         | Tighter padding when collapsed      |
| Nav items     | full width    | `w-9 mx-auto`   | 36px centered icons when collapsed  |
| Bottom area   | `px-2`        | `px-1.5`         | Matches nav container               |
| Bottom items  | full width    | `w-9 mx-auto`   | 36px centered icons when collapsed  |
| Icons         | 18px          | Same             | Phosphor Icons, `shrink-0`          |

---

## Collapse Toggle Behavior

### Expanded State

A `SidebarSimple` (Phosphor) icon button sits to the right of the logo. Clicking collapses the sidebar.

### Collapsed State

The **diamond logo itself** becomes the expand button:

- **Default:** Shows the 3-diamond Omni logo
- **Hover:** Diamonds fade out, a bold `CaretRight` arrow fades in (opacity transition, 200ms)
- **Click:** Expands the sidebar

Both icons are absolutely positioned inside a fixed-size container (`h-11 w-9`) to prevent layout shift on hover.

```tsx
<button className="group relative ... h-11 w-9 mx-auto">
  {/* Diamonds – fade out on hover */}
  <div className="absolute inset-0 ... group-hover:opacity-0 transition-opacity duration-200">
    {/* diamond spans */}
  </div>
  {/* Arrow – fade in on hover */}
  <CaretRight className="absolute opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
</button>
```

---

## Tooltips

When collapsed, all nav items and bottom area items show portal-based tooltips on hover using shadcn's `Tooltip` component (Radix UI).

- **Component:** `@/components/ui/tooltip` (`Tooltip`, `TooltipTrigger`, `TooltipContent`)
- **Provider:** `TooltipProvider` wraps the app in `src/app/layout.tsx`
- **Position:** `side="right"` with `sideOffset={12}`
- **Rendering:** Via Radix portal — escapes sidebar's `overflow-hidden`
- **Style:** Dark pill (`bg-foreground text-background`), rounded, with arrow indicator

```tsx
// Collapsed NavItem wraps link in Tooltip
<Tooltip>
  <TooltipTrigger asChild>{link}</TooltipTrigger>
  <TooltipContent side="right" sideOffset={12}>{label}</TooltipContent>
</Tooltip>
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

| Property  | Value        | Notes                               |
| --------- | ------------ | ----------------------------------- |
| Duration  | 0.35s        | Fast, responsive feel               |
| Easing    | `power2.out` | Smooth deceleration without jank    |
| Overwrite | `auto`       | Handles rapid toggle clicks cleanly |

Labels and section headers use **CSS transitions** (`max-w`, `opacity`) for show/hide animation via the `labelClasses` helper.

---

## Navigation Items

### General Section

| Item                 | Route         | Icon (Phosphor) |
| -------------------- | ------------- | --------------- |
| Dashboard            | `/dashboard`  | `House`         |
| Schedule             | `/schedule`   | `CalendarDots`  |
| Patients             | `/patients`   | `Users`         |
| Statistics & reports | `/statistics` | `ChartBar`      |
| Education            | `/education`  | `GraduationCap` |
| My articles          | `/articles`   | `Article`       |

### Tools Section

| Item           | Route        | Icon (Phosphor)  |
| -------------- | ------------ | ---------------- |
| Chats & calls  | `/chats`     | `ChatCircleDots` |
| Billing        | `/billing`   | `CreditCard`     |
| Documents base | `/documents` | `FolderOpen`     |

### Bottom Area (grouped card)

| Item     | Route       | Icon (Phosphor) |
| -------- | ----------- | --------------- |
| Settings | `/settings` | `Gear`          |
| Sign Out | (action)    | `SignOut`        |

### Account Card

| Item       | Icon (Phosphor) |
| ---------- | --------------- |
| My Account | `UserCircle`    |

---

## Styling Reference

### Active State

```tsx
active
  ? "bg-sidebar-accent text-sidebar-foreground"
  : "text-sidebar-foreground/55 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground";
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

### Collapsed Item Centering

```tsx
// Nav items use justify-center when collapsed (not padding-based)
collapsed ? 'w-9 mx-auto justify-center' : 'w-full pl-3 pr-3'
```

### Section Labels

```tsx
<p className="px-3 text-xs font-semibold uppercase tracking-[0.12em] text-sidebar-foreground/55">
  General
</p>
```

- Conditionally rendered (hidden when collapsed via `h-0 opacity-0`)
- Uppercase with 0.12em letter-spacing
- 55% opacity foreground color

### Settings/Sign Out Grouped Card

```tsx
// Border and background hidden when collapsed
collapsed ? 'border-transparent bg-transparent' : 'border border-sidebar-border bg-sidebar-accent/40'
```

---

## State Management

- **No props** – fully self-contained component
- `collapsed` initialized as `false` (hydration-safe)
- `localStorage` read in `useEffect` on mount
- Persisted on every toggle via `useEffect`
- `useLayoutEffect` runs GSAP animation on `collapsed` change
- `isActive` memoized with `useCallback` (depends on `pathname`)

---

## Dependencies

```typescript
import { useState, useRef, useLayoutEffect, useCallback, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House, CalendarDots, Users, ChartBar,
  GraduationCap, Article, ChatCircleDots, CreditCard, FolderOpen,
  Gear, SignOut, UserCircle, SidebarSimple, CaretRight,
} from "@phosphor-icons/react";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { useSignOut } from "@/features/auth/hooks/useSignOut";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import gsap from "gsap";
```

---

## Color Reference

| Token                     | Usage                        |
| ------------------------- | ---------------------------- |
| `bg-sidebar`              | Main sidebar background      |
| `bg-sidebar-accent`       | Active/hover item background |
| `text-sidebar-foreground` | Default text color           |
| `border-sidebar-border`   | Borders and dividers         |
| `bg-accent`               | Diamond logo fills           |
| `border-accent`           | Diamond logo borders         |
| `bg-foreground`           | Tooltip background           |
| `text-background`         | Tooltip text                 |

---

## Visual Reference

### Expanded (200px)

```
┌──────────────────────────┐
│ ◇◇◇ Omni           ⊞   │
│                          │
├──────────────────────────┤
│ GENERAL                  │
│  ▪ Dashboard             │
│  ▪ Schedule              │
│  ▪ Patients              │
│  ▪ Statistics & reports  │
│  ▪ Education             │
│  ▪ My articles           │
│──────────────────────────│
│ TOOLS                    │
│  ▪ Chats & calls         │
│  ▪ Billing               │
│  ▪ Documents base        │
├──────────────────────────┤
│ ┌──────────────────────┐ │
│ │ ⚙ Settings           │ │
│ │ → Sign Out           │ │
│ └──────────────────────┘ │
│ ┌──────────────────────┐ │
│ │ 👤 My Account      › │ │
│ └──────────────────────┘ │
└──────────────────────────┘
```

### Collapsed (64px)

```
┌──────┐
│ ◇◇◇  │  ← hover: ▶ (expand)
│      │
├──────┤
│  ▪   │ ← hover: [Dashboard]  (tooltip pill)
│  ▪   │
│  ▪   │
│  ▪   │
│  ▪   │
│  ▪   │
│──────│
│  ▪   │
│  ▪   │
│  ▪   │
├──────┤
│  ⚙   │ ← hover: [Settings]
│  →   │ ← hover: [Sign Out]
│ ┌──┐ │
│ │👤│ │
│ └──┘ │
└──────┘
```

---

## Modification Checklist

When modifying the Sidebar:

- [ ] Maintain GSAP context cleanup in `useLayoutEffect` return
- [ ] Keep diamond logo button fixed-size (`h-11 w-9`) to prevent layout shift
- [ ] Use `justify-center` (not padding) for collapsed item centering
- [ ] Wrap collapsed interactive items in `<Tooltip>` for accessibility
- [ ] Ensure `TooltipProvider` remains in root layout (`src/app/layout.tsx`)
- [ ] Use `labelClasses()` helper for collapsible text animation
- [ ] Keep `NavItem` as a standalone component outside `Sidebar`
- [ ] Verify route matching logic if adding new nav items
- [ ] Update both `generalItems` and `toolsItems` arrays when adding routes
- [ ] Test GSAP animation on rapid toggle clicks (`overwrite: 'auto'`)
- [ ] Ensure collapsed items use `w-9 mx-auto justify-center`
- [ ] Hide grouped card border/bg when collapsed (`border-transparent bg-transparent`)
- [ ] Run `pnpm nx run web:build` to check for errors

