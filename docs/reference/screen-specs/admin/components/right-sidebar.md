# Right Sidebar Component Specification

> **File:** `src/components/shared/layout/RightSidebarDrawer.tsx`
> **Layout shell:** `UniversalLayout`
> **Context provider:** `RightSidebarDrawerProvider`

## Overview

The right sidebar is a shared action rail plus floating drawer used by admin and provider shells. The rail remains visible as a `w-12` dock, and an open panel renders as a `w-[480px]` drawer offset from that rail.

## Verified Against

- `apps/web/src/components/shared/layout/RightSidebarDrawer.tsx`
- `apps/web/src/components/shared/layout/UniversalLayout.tsx`
- `apps/web/src/components/shared/layout/CalendarSidebar.tsx`
- `apps/web/src/features/staff/components/StaffBillingCopilotSidebar.tsx`
- `apps/web/src/features/provider/components/ProviderClinicalCopilotSidebar.tsx`
- `apps/web/src/features/provider/components/ProviderComplianceCopilotSidebar.tsx`

## Current Structure

```
RightSidebarDrawer
├── action rail (`w-12`)
│   ├── calendar toggle
│   ├── clinical copilot toggle (provider)
│   ├── billing copilot toggle (admin)
│   └── compliance copilot toggle (provider)
└── floating drawer (`w-[480px]`, `right-14`)
    ├── CalendarSidebar
    ├── StaffBillingCopilotSidebar
    ├── ProviderClinicalCopilotSidebar
    └── ProviderComplianceCopilotSidebar
```

## Current Persona Support

| Persona | Panels supported in component | Rendered by `UniversalLayout` |
| --- | --- | --- |
| admin | calendar, billing copilot | yes |
| provider | calendar, clinical copilot, compliance copilot | yes |
| facilities | none | no |
| fulfillment | billing copilot logic exists in component state | no |

Implementation note:

- fulfillment billing support exists in the component logic, but the fulfillment shell does not currently mount the drawer

## Drawer Rules

- the rail owns open and close actions
- child sidebar panels should not add their own top-right close button
- panel switching is driven by the drawer context state, not by separate route changes

## Layout Facts

| Element | Value |
| --- | --- |
| Right rail width | `w-12` |
| Drawer panel width | `w-[480px]` |
| Open drawer offset | `right-14` |
| Rail rendering | admin and provider only |

## Related Files

- `RightSidebarDrawer.tsx`
- `CalendarSidebar.tsx`
- `StaffBillingCopilotSidebar.tsx`
- `ProviderClinicalCopilotSidebar.tsx`
- `ProviderComplianceCopilotSidebar.tsx`
- `UniversalLayout.tsx`
