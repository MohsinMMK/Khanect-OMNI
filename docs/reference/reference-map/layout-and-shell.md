# Layout and Shell Map

Verified against:

- `apps/web-vite/app/app/layout.tsx`
- `apps/web-vite/app/app/(dashboard)/layout.tsx`
- `apps/web-vite/app/app/(provider)/layout.tsx`
- `apps/web-vite/app/app/(facilities)/layout.tsx`
- `apps/web-vite/app/app/(fulfillment)/layout.tsx`
- `apps/web-vite/app/app/(platform)/layout.tsx`
- `apps/web-vite/app/components/shared/layout/UniversalLayout.tsx`
- `apps/web-vite/app/components/shared/layout/RightSidebarDrawer.tsx`
- `apps/web-vite/app/components/shared/layout/sidebar-config.ts`

## Root App Shell

`apps/web-vite/app/app/layout.tsx` provides the outer application frame:

- `TRPCProvider`
- `ThemeProvider`
- `TooltipProvider`
- root `Toaster`
- `Outfit` as `--font-sans`

This file is the source of truth for global providers and top-level body structure.

## Route-Group Shells

| Route group | Layout file | Shell | Notes |
| --- | --- | --- | --- |
| root | `apps/web-vite/app/app/layout.tsx` | provider shell only | no persona sidebar |
| `(auth)` | inherits root | route-owned auth pages | no persona shell |
| `(dashboard)` | `apps/web-vite/app/app/(dashboard)/layout.tsx` | `UniversalLayout persona="admin"` | default admin shell |
| `(provider)` | `apps/web-vite/app/app/(provider)/layout.tsx` | `UniversalLayout persona="provider"` | provider shell |
| `(facilities)` | `apps/web-vite/app/app/(facilities)/layout.tsx` | `UniversalLayout persona="facilities"` | facilities shell |
| `(fulfillment)` | `apps/web-vite/app/app/(fulfillment)/layout.tsx` | `UniversalLayout persona="fulfillment"` | fulfillment shell |
| `(platform)` | `apps/web-vite/app/app/(platform)/layout.tsx` | `PlatformLayout` | separate shell path, no `UniversalLayout` |

## `UniversalLayout`

`apps/web-vite/app/components/shared/layout/UniversalLayout.tsx` is the primary persona shell for:

- admin
- provider
- facilities
- fulfillment

### What It Composes

- `TenantProvider`
- `CommandPaletteProvider`
- `SidebarProvider`
- persona-specific left sidebar
- `TopNavBar`
- `RightSidebarDrawerProvider`
- content frame with `p-4 pr-16`
- `CommandPalette`
- nested `Toaster`

### Behavior

| Concern | Current behavior |
| --- | --- |
| Sidebar selection | `Sidebar`, `ProviderSidebar`, `FacilitiesSidebar`, or `FulfillmentSidebar` by persona |
| Right drawer visibility | rendered only for `admin` and `provider` |
| Schedule overflow | `/schedule` and `/provider/schedule` use `overflow-hidden` in the main area |
| Content spacing | shell applies `p-4 pr-16`; children render inside `div.p-0` |

## `RightSidebarDrawer`

`apps/web-vite/app/components/shared/layout/RightSidebarDrawer.tsx` is the shared right-rail and drawer system.

### Current Dimensions

| Element | Value |
| --- | --- |
| Right rail | `w-12` |
| Drawer panel | `w-[480px]` |
| Drawer offset | `right-14` when open |

### Current Panel Support

| Persona | Supported panels in component | Currently rendered by `UniversalLayout` |
| --- | --- | --- |
| admin | calendar, billing copilot | yes |
| provider | calendar, clinical copilot, compliance copilot | yes |
| facilities | none | no |
| fulfillment | billing copilot supported in component logic | no |

Implementation note:
- fulfillment-specific billing support exists in the drawer component, but `UniversalLayout` does not currently render the drawer for the fulfillment persona.

## Sidebar Configuration

`apps/web-vite/app/components/shared/layout/sidebar-config.ts` is the source of truth for persona navigation labels, hrefs, icons, and settings/profile paths.

### Current Config Objects

- `adminSidebarConfig`
- `providerSidebarConfig`
- `facilitiesSidebarConfig`
- `fulfillmentSidebarConfig`

### Known Navigation Drift

- `adminSidebarConfig` includes `/education`, `/articles`, and `/chats`
- those routes do not currently exist under `apps/web-vite/app/app`
- treat those entries as config drift until matching routes are implemented or removed

## Platform Layout Exception

`apps/web-vite/app/app/(platform)/layout.tsx` does not use `UniversalLayout`.

It uses:

- `SidebarProvider`
- `PlatformSidebar`
- `SidebarInset`

That makes platform a separate shell family and a separate documentation concern from the four operational personas.

## Route-Level Exceptions

Some admin routes inside `(dashboard)` also wrap `UniversalLayout` directly in the page file:

- `/compliance`
- `/api-docs`
- `/ai-assistant`

Those pages should be treated as implementation exceptions, not as the default shell pattern.
