# Right Sidebar Component Specification

> **File:** `src/components/shared/layout/RightSidebarDrawer.tsx`  
> **Children:** `CalendarSidebar`, `StaffBillingCopilotSidebar`, `ProviderClinicalCopilotSidebar`  
> **Layout:** `UniversalLayout`  
> **Last Updated:** 2026-03-21

---

## Overview

A dynamic-width Right Slim Sidebar (`w-12`) that serves as a permanent action dock for contextual tools. Clicking any of the docked icons slides out a full `w-[480px]` floating drawer panel (Calendar, Clinical Copilot, Billing Copilot, Compliance Copilot).

---

## Component Structure

```
RightSidebarDrawer (w-12, fixed right, bg-background/80)
├── Action Dock (Slim Bar)
│   ├── Calendar Icon Toggle
│   ├── Clinical Copilot Icon Toggle (Provider only)
│   ├── Billing Copilot Icon Toggle (Admin/Fulfillment only)
│   └── Compliance Copilot Icon Toggle (Provider only)
└── Floating Drawer (w-[480px], absolute right-14)
    ├── CalendarSidebar
    ├── StaffBillingCopilotSidebar
    ├── ProviderClinicalCopilotSidebar
    └── ProviderComplianceCopilotSidebar
```

> **Note:** The floating drawer manages its own open/close state via the icon toggles in the slim bar. Individual sidebar components (like `StaffBillingCopilotSidebar`) do not contain a close `X` button in their headers.

---

## Copilot Panels (shadcn Composition)

The AI Copilot panels (`StaffBillingCopilotSidebar`, etc.) follow strict `coss-ui-ux` structural guidelines:
- **Root Layout:** `flex h-full flex-col bg-background`
- **Header:** Contains a descriptive `Badge` (`variant="secondary"`) and title.
- **Scroll Area:** Uses `flex-1 overflow-y-auto` to allow internal content to scroll without shifting the header.
- **Content Blocks:** Built entirely using `Card`, `CardHeader`, `CardTitle`, and `CardContent`.
- **Flex Constraints:** `Card` components use `flex flex-col` to ensure internal content (like action buttons) is not cut off by grid compression.
- **Interaction:** Quick action buttons utilize `toast` from `sonner` for user feedback.

---

## Calendar & Timeline Section

The floating drawer dynamically renders `<CalendarSidebar>` which itself contains the shadcn Calendar and the `Timeline` component.

### Reference Date System

```typescript
const DASHBOARD_REFERENCE_TIMESTAMP = Date.UTC(2026, 2, 9, 12, 0, 0);
export const DASHBOARD_REFERENCE_DATE_LABEL = 'March 9';

export function createDashboardReferenceDate() {
  return new Date(DASHBOARD_REFERENCE_TIMESTAMP);  // March 9, 2026
}
```

---

## Provider Variant

**File:** `src/features/provider/components/ProviderRightSidebar.tsx` (Legacy) / Handled via Persona Prop

| Feature | Admin Persona | Provider Persona |
|---------|-------------------|---------------------|
| Copilot Access | Billing Copilot | Clinical & Compliance Copilot |
| Floating UI | `StaffBillingCopilotSidebar` | `ProviderClinicalCopilotSidebar` |

---

## Responsive Behavior

| Breakpoint | Behavior |
|------------|----------|
| Desktop | Slim bar visible, drawer slides over content |
| Tablet | Slim bar visible |
| Mobile | Hidden |

---

## Related Files

| File | Purpose |
|------|---------|
| `RightSidebarDrawer.tsx` | Main slim sidebar and drawer logic |
| `StaffBillingCopilotSidebar.tsx` | Billing AI context |
| `ProviderClinicalCopilotSidebar.tsx` | Clinical AI context |
| `ProviderComplianceCopilotSidebar.tsx` | Compliance AI context |
| `CalendarSidebar.tsx` | Calendar + Timeline drawer content |
| `UniversalLayout.tsx` | Layout controller |

---

## Modification Checklist

- [ ] Ensure any new copilot sidebar components are added to the Drawer's context state
- [ ] Keep `shadcn` Card compositions strictly flex-based to prevent clipping
- [ ] Ensure toasts provide immediate interaction feedback for quick actions
- [ ] Run `pnpm nx run web:build` to verify
