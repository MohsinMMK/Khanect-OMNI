# Right Sidebar Component Specification

> **File:** `src/components/shared/layout/RightSidebarDrawer.tsx`
> **Layout shell:** `UniversalLayout`
> **Context provider:** `RightSidebarDrawerProvider`

## Overview

The right sidebar is a shared action rail plus floating drawer used by admin and provider shells. The rail remains visible as a `w-12` dock, and an open panel renders as a `w-[480px]` drawer offset from that rail.

## Verified Against

- `apps/web-vite/app/components/shared/layout/RightSidebarDrawer.tsx`
- `apps/web-vite/app/components/shared/layout/UniversalLayout.tsx`
- `apps/web-vite/app/components/shared/layout/CalendarSidebar.tsx`
- `apps/web-vite/app/features/staff/components/StaffBillingCopilotSidebar.tsx`
- `apps/web-vite/app/features/provider/components/ProviderClinicalCopilotSidebar.tsx`
- `apps/web-vite/app/features/provider/components/ProviderComplianceCopilotSidebar.tsx`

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

## Calendar Panel Specification

### Component
- **Main:** `Calendar` from `@khanect/ui` (react-day-picker based)
- **Wrapper:** `Card`, `CardHeader`, `CardTitle`, `CardContent` from `@khanect/ui`

### Layout
| Property | Value |
|----------|-------|
| Container | `Card` with `flex-1` |
| Card header | `pb-2` compact padding |
| Card content | `p-0` (calendar provides its own padding) |
| Calendar width | 100% of available space |
| Calendar height | Square (matches width) |

### Square Calendar Sizing
The drawer width is `480px` with `p-4` padding, leaving `448px` available content width.

To achieve a square calendar that fits the drawer width:

```tsx
import { useState } from "react";
import { Calendar } from "@khanect/ui";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";

function CalendarPanel() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <div className="flex flex-col h-full p-4">
      <Card className="flex-1">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Calendar</CardTitle>
        </CardHeader>
        <CardContent className="p-0 flex justify-center">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="w-full"
            style={{ "--cell-size": "3.5rem" } as React.CSSProperties}
          />
        </CardContent>
      </Card>
    </div>
  );
}
```

### Sizing Breakdown
| Element | Calculation | Result |
|---------|-------------|--------|
| Drawer width | `w-[480px]` | 480px |
| Drawer padding | `p-4` (16px × 2) | 32px |
| Available width | 480px - 32px | 448px |
| Cell size | `--cell-size: 3.5rem` | 56px |
| 7 columns | 56px × 7 | 392px |
| With gaps | ~8px gaps | ~448px |
| Aspect ratio | width ≈ height | Square |

### Styling Notes
- Use `--cell-size` CSS variable to control day cell dimensions
- Calendar component uses `aspect-square` on day cells by default
- The `w-full` class ensures the calendar expands to fill the Card width
- Remove CardContent padding (`p-0`) to let the calendar handle its own spacing

## Related Files

- `RightSidebarDrawer.tsx`
- `CalendarSidebar.tsx`
- `StaffBillingCopilotSidebar.tsx`
- `ProviderClinicalCopilotSidebar.tsx`
- `ProviderComplianceCopilotSidebar.tsx`
- `UniversalLayout.tsx`
