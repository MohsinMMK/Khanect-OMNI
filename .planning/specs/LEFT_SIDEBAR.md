# Left Sidebar Component Documentation

> **File:** `src/components/layout/Sidebar.tsx`
> **Last Updated:** February 2026

---

## Overview

The Left Sidebar is a fixed, collapsible navigation panel positioned on the left side of the application. It provides primary navigation with sectioned menu items and supports smooth GSAP-powered toggle animations.

**Key Features:**

- Collapsible design (240px ↔ 64px)
- GSAP-powered ultra-smooth animations
- Sectioned navigation (General / Tools)
- Active route highlighting
- Sign out functionality

---

## Component Structure

```
Sidebar (fixed, left-4, top-4, h-[calc(100vh-32px)], bg-sidebar, rounded-2xl)
├── Toggle Button (absolute, -right-2, top-[38px])
│   └── ChevronLeft/Right Icon
├── Logo Section (pt-8, pb-6, text-center)
│   └── "Omni" / "O" (collapsed)
├── Navigation (flex-1, overflow-y-auto)
│   ├── General Section
│   │   ├── Section Label (hidden when collapsed)
│   │   └── Nav Items (Dashboard, Schedule, Patients, etc.)
│   └── Tools Section
│       ├── Section Label (hidden when collapsed)
│       └── Nav Items (Chats, Billing, Documents, etc.)
└── Footer (border-t)
    └── Log out Button
```

---

## Layout Measurements

| Element           | Expanded           | Collapsed     | Notes                            |
| ----------------- | ------------------ | ------------- | -------------------------------- |
| Sidebar Width     | `w-60` (240px)     | `w-16` (64px) | GSAP animated                    |
| **Position**      | `fixed`            | Same          | `left-4 top-4` (Floating)        |
| **Height**        | `calc(100vh-32px)` | Same          | Accounts for top/bottom margins  |
| **Border Radius** | `rounded-2xl`      | Same          | 16px radius                      |
| Toggle Button     | `h-6 w-6`          | Same          | Positioned at `top-[38px]`       |
| Toggle Position   | `-right-2`         | Same          | Half-visible on edge             |
| Logo Padding      | `pt-8 pb-6`        | Same          | Logo scales 0.95x when collapsed |
| Nav Item Padding  | `px-3 py-2`        | `px-2`        | Centered icons when collapsed    |
| Icons             | `h-5 w-5`          | Same          | `shrink-0` to prevent resize     |
| Footer Padding    | `p-3`              | Same          | Border-top divider               |

---

## Toggle Button Specifications

```tsx
<button
  onClick={onToggle}
  className="absolute -right-2 top-[38px] h-6 w-6 rounded-full
             bg-accent-pink text-sidebar flex items-center justify-center
             hover:bg-accent-pink/90 transition-colors z-50
             focus:outline-none border-2 border-[#1C1C1C]"
>
```

| Property     | Value             | Notes                        |
| ------------ | ----------------- | ---------------------------- |
| Position     | `absolute`        | Relative to sidebar          |
| Right Offset | `-right-2` (-8px) | Half-visible on sidebar edge |
| Top Offset   | `top-[38px]`      | Aligned with logo center     |
| Size         | `h-6 w-6` (24px)  | Compact circular button      |
| Background   | `bg-accent-pink`  | Pink accent color            |
| Border       | `2px #1C1C1C`     | Matches sidebar background   |
| Icon Size    | `h-3 w-3` (12px)  | Chevron left/right           |

---

## GSAP Animation Configuration

```tsx
// Sidebar width animation
gsap.to(sidebarRef.current, {
  width: collapsed ? 64 : 240,
  duration: 0.8,
  ease: "circ.out",
  overwrite: "auto",
});

// Logo scale animation
gsap.to(logoRef.current, {
  scale: collapsed ? 0.95 : 1,
  duration: 0.7,
  ease: "circ.out",
  overwrite: "auto",
});
```

| Animation  | Duration | Easing     | Notes                     |
| ---------- | -------- | ---------- | ------------------------- |
| Width      | 0.8s     | `circ.out` | Ultra smooth deceleration |
| Logo Scale | 0.7s     | `circ.out` | Subtle scale effect       |

**Why `circ.out`?** Provides a silky, buttery deceleration curve that feels premium and responsive.

---

## Navigation Items

### General Section

| Item                 | Route        | Icon            |
| -------------------- | ------------ | --------------- |
| Dashboard            | `/dashboard` | LayoutDashboard |
| Schedule             | `/schedule`  | CalendarDays    |
| Patients             | `/patients`  | Users           |
| Statistics & reports | `/analytics` | BarChart3       |
| Education            | `/education` | GraduationCap   |
| My articles          | `/articles`  | FileText        |

### Tools Section

| Item           | Route        | Icon          |
| -------------- | ------------ | ------------- |
| Chats & calls  | `/chats`     | MessageSquare |
| Billing        | `/billing`   | CreditCard    |
| Documents base | `/documents` | FolderOpen    |
| Settings       | `/settings`  | Settings      |

---

## Styling Reference

### Active State

```tsx
isActive(href)
  ? "bg-sidebar-accent text-accent-pink"
  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground";
```

### Active Route Detection

```typescript
const isActive = (href: string) => {
  if (href === "/dashboard") {
    return pathname === "/dashboard" || pathname === "/";
  }
  return pathname === href || pathname.startsWith(href + "/");
};
```

### Section Labels

```tsx
<p className="px-3 mb-2 text-xs font-medium text-sidebar-foreground/50 uppercase tracking-wider">
  General
</p>
```

- Hidden when sidebar is collapsed
- Uppercase with letter-spacing
- 50% opacity foreground color

---

## Props Interface

```typescript
interface SidebarProps {
  collapsed?: boolean; // Default: false
  onToggle?: () => void; // Called when toggle button clicked
}
```

---

## Dependencies

```typescript
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  BarChart3,
  GraduationCap,
  FileText,
  MessageSquare,
  CreditCard,
  FolderOpen,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
```

---

## Visual Reference

### Expanded State (240px)

```
┌────────────────────────────────────────┐○
│              Omni                      │←Toggle
├────────────────────────────────────────┤
│ GENERAL                                │
│  🏠 Dashboard                          │
│  📅 Schedule                           │
│  👥 Patients                           │
│  📊 Statistics & reports               │
│  🎓 Education                          │
│  📄 My articles                        │
├────────────────────────────────────────┤
│ TOOLS                                  │
│  💬 Chats & calls                      │
│  💳 Billing                            │
│  📁 Documents base                     │
│  ⚙️ Settings                           │
├────────────────────────────────────────┤
│  🚪 Log out                            │
└────────────────────────────────────────┘
```

### Collapsed State (64px)

```
┌────────┐○
│   O    │←Toggle
├────────┤
│  🏠   │
│  📅   │
│  👥   │
│  📊   │
│  🎓   │
│  📄   │
├────────┤
│  💬   │
│  💳   │
│  📁   │
│  ⚙️   │
├────────┤
│  🚪   │
└────────┘
```

---

## Color Reference

| Token                | Usage                        |
| -------------------- | ---------------------------- |
| `bg-sidebar`         | Main sidebar background      |
| `bg-sidebar-accent`  | Active/hover item background |
| `text-accent-pink`   | Active item text             |
| `sidebar-foreground` | Default text color           |
| `sidebar-border`     | Footer border                |

---

## Key Modifications History

1. **Toggle Alignment**: Changed from `top-8` to `top-[38px]` to align with logo
2. **Toggle Size**: Reduced from `h-8 w-8` to `h-6 w-6` for subtler appearance
3. **GSAP Integration**: Added smooth animations replacing CSS transitions
4. **Easing Refinement**: Changed from `power2.inOut` → `expo.out` → `circ.out`
5. **Logo Branding**: Changed from "intelly" to "Omni"

---

## Modification Checklist

When modifying the Sidebar:

- [ ] Maintain GSAP context cleanup in useLayoutEffect return
- [ ] Keep toggle button `z-50` above sidebar content
- [ ] Test collapsed state tooltip titles for accessibility
- [ ] Verify route matching logic if adding new nav items
- [ ] Update both `generalItems` and `toolsItems` arrays when adding routes
- [ ] Test GSAP animation on rapid toggle clicks (overwrite: 'auto')
- [ ] Run `bun run build` to check for errors
