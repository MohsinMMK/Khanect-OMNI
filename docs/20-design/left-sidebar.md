# Left Sidebar

> **Shared implementation:** `apps/web-vite/app/components/shell/AppSidebar.tsx`
> **Layout shell:** `AppShell` (`apps/web-vite/app/components/shell/AppShell.tsx`)
> **Navigation types:** `apps/web-vite/app/components/shell/sidebar-config.ts`

## Overview

All five web personas (admin, provider, facilities, fulfillment, platform) share the same underlying `AppSidebar` component and differ only by their config object. Each persona has a thin wrapper (`AdminSidebar.tsx`, `ProviderSidebar.tsx`, etc.) that passes its respective config and persona key to `AppSidebar`.

> **Note:** `PlatformSidebar` passes `persona="admin"` because `platform` is not part of the switchable `PersonaType`; platform routes use `PlatformShell` directly.

The sidebar is rendered inside `AppShell`, which wraps it in `SidebarProvider` and `RightSidebarDrawerProvider`, renders a `TopNav`, and conditionally shows the right-edge drawer for admin and provider personas.

## Verified Against

- `apps/web-vite/app/components/shell/AppShell.tsx`
- `apps/web-vite/app/components/shell/AppSidebar.tsx`
- `apps/web-vite/app/components/shell/AdminSidebar.tsx`
- `apps/web-vite/app/components/shell/ProviderSidebar.tsx`
- `apps/web-vite/app/components/shell/FacilitiesSidebar.tsx`
- `apps/web-vite/app/components/shell/FulfillmentSidebar.tsx`
- `apps/web-vite/app/components/shell/PlatformSidebar.tsx`
- `apps/web-vite/app/components/shell/sidebar-config.ts`
- `apps/web-vite/app/components/shell/admin-sidebar-config.ts`
- `apps/web-vite/app/components/shell/provider-sidebar-config.ts`
- `apps/web-vite/app/components/shell/facilities-sidebar-config.ts`
- `apps/web-vite/app/components/shell/fulfillment-sidebar-config.ts`
- `apps/web-vite/app/components/shell/platform-sidebar-config.ts`
- `apps/web-vite/app/components/shell/RightSidebarDrawer.tsx`
- `apps/web-vite/app/components/shell/TopNav.tsx`

## Current Structure

```
AppShell
-> SidebarProvider (defaultOpen={true})
   -> RightSidebarDrawerProvider
      -> AdminSidebar (or Provider/Facilities/Fulfillment/Platform)
         -> AppSidebar config={adminSidebarConfig}
            -> Sidebar (from @khanect/ui)
               -> SidebarHeader
                  -> Logo + Persona selector dropdown
                  -> Sidebar toggle (hover-visible when collapsed)
               -> SidebarContent
                  -> Search trigger (opens ⌘K command palette)
                  -> Nav groups with items
                     -> SidebarMenuItem with icon, label, shortcut
                     -> Active state via `isActive` on SidebarMenuButton (`data-active` styling); icons are unchanged
               -> SidebarFooter
                  -> Account dropdown (profile, settings, theme, sign-out)
      -> SidebarInset
         -> TopNav (sticky, all breakpoints)
            -> Brand + hamburger (mobile) + action icons (admin/provider)
         -> section content area
         -> RightSidebarDrawer (admin/provider only, floating panel)
```

## Current Behavior

| Concern | Current behavior |
| --- | --- |
| Expanded width | `240px` (`15rem`, `--sidebar-width`) |
| Collapsed width | `64px` (`4rem`, `--sidebar-width-icon`) |
| Collapse control | `useSidebar()` state from `@khanect/ui/components/sidebar`; persisted to `document.cookie` |
| Active route matching | `prefix` (default), `exact`, or `root-or-exact` from nav item `match` field |
| Collapsed labels | hidden; tooltip reveals on hover via `SidebarMenuButton` `tooltip` prop |
| Account area | profile, settings, theme toggle, and sign-out menu |
| Persona switcher | `<Select>` dropdown in sidebar header; navigates to persona default route |
| Command palette | Built into `AppSidebar`; lists all nav items from config; triggered by ⌘K or search button |
| Right drawer | Calendar + AI assistant floating panel; shown only for `admin` and `provider` personas. Toggles live in `TopNav`. |
| Top nav | Sticky `h-14` bar with brand, hamburger (mobile), and action icons (assistant, calendar, notifications) |

## Visual Treatment

- Uses sidebar semantic tokens: `bg-sidebar`, `text-sidebar-foreground`, `bg-sidebar-accent`, `border-sidebar-border`
- Icons from `lucide-react`, imported directly as `…Icon` names (coss ui convention; no Hugeicons, Phosphor, or Radix icons)
- Nav configs pass the lucide component as `icon` (for example `icon: BellIcon`); do not import other icon packs
- Collapsed state swaps full brand row for compact branded toggle
- Mobile header: `bg-background/80 backdrop-blur-sm sticky top-0 z-30`

## Persona Relationship

All personas share `AppSidebar` and differ only by config:

| Persona | Entry file | Config object | Route layout |
|---------|-----------|---------------|-------------|
| admin | `AdminSidebar.tsx` | `adminSidebarConfig` | `_authenticated._admin.tsx` |
| provider | `ProviderSidebar.tsx` | `providerSidebarConfig` | `_authenticated._provider.tsx` |
| facilities | `FacilitiesSidebar.tsx` | `facilitiesSidebarConfig` | `_authenticated._facilities.tsx` |
| fulfillment | `FulfillmentSidebar.tsx` | `fulfillmentSidebarConfig` | `_authenticated._fulfillment.tsx` |
| platform | `PlatformSidebar.tsx` | `platformSidebarConfig` | `_platform.tsx` |

### Persona Nav Summary

| Persona | Groups | Root Tabs | Dropdown Groups | Total Navigable |
|--------|--------|-----------|-----------------|-----------------|
| **admin** | 4 | 7 | 3 (Engagement 4, Compliance 4, AI & Tools 4) | 19 |
| **provider** | 1 | 4 | 0 | 4 |
| **facilities** | 1 | 7 | 0 | 7 |
| **fulfillment** | 1 | 7 | 0 | 7 |
| **platform** | 1 | 5 | 0 | 5 |

#### Admin Detail

| Type | Items |
|------|-------|
| **Root tabs** (one-click) | Dashboard, Patients, Schedule, Bed Board, Staff, Billing, Statistics |
| **Engagement dropdown** | Health Timeline, Reminders, Education, Referrals |
| **Compliance dropdown** | Compliance, Consents, Audit Logs, Anonymization |
| **AI & Tools dropdown** | AI Insights, AI Assistant, Documents, API Docs |

Dropdown groups use `Collapsible` (Base UI) with `SidebarMenuSub` / `SidebarMenuSubButton` / `SidebarMenuSubItem`. The parent button shows a `CaretDown` chevron that rotates when open. Auto-opens when any child route is active.

## Route-Level Integration

Each persona layout route sets `persona` in `beforeLoad` context and role-guards via `ROLE_ALLOWED`:

```tsx
// Example: _authenticated._admin.tsx
export const Route = createFileRoute("/_authenticated/_admin")({
  beforeLoad: async ({ context }) => {
    if (!ROLE_ALLOWED.admin.includes(session.profile.role)) {
      throw redirect({ to: "/login" });
    }
    await requireAuthorization({ ... }); // OpenFGA ReBAC guard
    return { persona: "admin" as const };
  },
  component: () => <AppShell persona="admin" />,
});
```

Platform routes use `PlatformShell` directly with `SidebarProvider defaultOpen={false}`.

## Related Files

- `AppShell.tsx` — Layout shell; mounts sidebar, top nav, right drawer
- `TopNav.tsx` — Sticky top navigation bar with action icons
- `AppSidebar.tsx` — Shared sidebar implementation (all personas). Props: `config`, `persona`.
- `AdminSidebar.tsx` — Admin persona wrapper
- `ProviderSidebar.tsx` — Provider persona wrapper
- `FacilitiesSidebar.tsx` — Facilities persona wrapper
- `FulfillmentSidebar.tsx` — Fulfillment persona wrapper
- `PlatformSidebar.tsx` — Platform/super-admin wrapper
- `sidebar-config.ts` — Type definitions (`PersonaType`, `SharedSidebarConfig`, etc.)
- `admin-sidebar-config.ts` — Admin nav groups and account config
- `provider-sidebar-config.ts` — Provider nav groups and account config
- `facilities-sidebar-config.ts` — Facilities nav groups and account config
- `fulfillment-sidebar-config.ts` — Fulfillment nav groups and account config
- `platform-sidebar-config.ts` — Platform nav groups and account config
- `RightSidebarDrawer.tsx` — Right-edge calendar + AI assistant drawer. No persona prop.
- `AppBreadcrumb.tsx` — Breadcrumb nav with persona switcher
- `route-labels.ts` — Route ID → label mapping, persona role guards
