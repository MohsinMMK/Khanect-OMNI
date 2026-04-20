# Left Sidebar Component Specification

> **Admin entry file:** `src/components/shared/layout/Sidebar.tsx`
> **Layout shell:** `UniversalLayout persona="admin"`
> **Navigation source:** `src/components/shared/layout/sidebar-config.ts`

## Overview

The admin left sidebar is the current operational navigation shell for admin pages. The admin entry component delegates to a shared sidebar implementation with `adminSidebarConfig`, while provider, facilities, and fulfillment use their own persona entry files against the same underlying sidebar pattern.

## Verified Against

- `apps/web-vite/app/components/shared/layout/Sidebar.tsx`
- `apps/web-vite/app/components/shared/layout/ProviderSidebar.tsx`
- `apps/web-vite/app/components/shared/layout/FacilitiesSidebar.tsx`
- `apps/web-vite/app/components/shared/layout/FulfillmentSidebar.tsx`
- `apps/web-vite/app/components/shared/layout/sidebar-config.ts`

## Current Structure

```
Sidebar entry
-> shared sidebar implementation with adminSidebarConfig
   -> SidebarHeader
   -> SidebarContent
      -> grouped nav items
   -> SidebarFooter
      -> account menu
```

## Current Behavior

| Concern | Current behavior |
| --- | --- |
| Expanded width | `200px` |
| Collapsed width | `64px` |
| Collapse control | `useSidebar()` state from the shared sidebar primitive |
| Active route matching | exact, root-or-exact, or prefix matching from nav item config |
| Collapsed labels | hidden, with tooltip-based label reveal |
| Account area | profile, settings, theme toggle, and sign-out menu |

## Visual Treatment

- uses sidebar semantic tokens such as `bg-sidebar`, `text-sidebar-foreground`, `bg-sidebar-accent`, and `border-sidebar-border`
- uses the repo icon wrapper through the sidebar config entries
- collapsed state swaps the full brand row for a compact branded toggle button

## Persona Relationship

| Persona | Entry file | Config object |
| --- | --- | --- |
| admin | `Sidebar.tsx` | `adminSidebarConfig` |
| provider | `ProviderSidebar.tsx` | `providerSidebarConfig` |
| facilities | `FacilitiesSidebar.tsx` | `facilitiesSidebarConfig` |
| fulfillment | `FulfillmentSidebar.tsx` | `fulfillmentSidebarConfig` |

## Documentation Rules

- treat `sidebar-config.ts` as the source of truth for labels, hrefs, icons, and settings/profile paths
- treat `UniversalLayout.tsx` as the source of truth for when the sidebar is mounted
- do not document old GSAP width animation behavior; the current sidebar relies on the shared sidebar primitive state

## Related Files

- `Sidebar.tsx`
- `ProviderSidebar.tsx`
- `FacilitiesSidebar.tsx`
- `FulfillmentSidebar.tsx`
- `sidebar-config.ts`
- `UniversalLayout.tsx`
