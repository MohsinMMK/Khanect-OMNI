# Staff Billing Copilot Component Specification

> **File:** `src/features/staff/components/StaffBillingCopilotSidebar.tsx`
> **Layout Context:** Rendered within `RightSidebarDrawer`
> **Role:** Admin / Staff (Fulfillment / Billing)
> **Last Updated:** 2026-03-23

---

## Overview

The `StaffBillingCopilotSidebar` is an AI-powered billing assistant panel that slides out from the `RightSidebarDrawer`. It provides context-aware billing support by preloading patient data, outstanding balances, and insurance status based on where the user opened the copilot (e.g., patient search, billing dashboard).

---

## Component Structure

```
StaffBillingCopilotSidebar (flex h-full flex-col bg-background)
├── Header
│   ├── Badge ("Billing copilot" with Sparkles icon)
│   ├── Title ("Billing operations support")
│   └── Description (Source context label)
└── Scrollable Content (flex-1 overflow-y-auto)
    ├── Patient Billing Context Card
    │   ├── Patient Name & ID
    │   ├── Current Balance (formatted in INR)
    │   └── Insurance Status Badge
    ├── Quick Actions Card
    │   ├── Create invoice button
    │   ├── Process payment button
    │   └── Verify insurance button
    ├── Prepared Context Card
    │   └── Summary of preloaded data
    ├── Suggested Tasks Card
    │   └── Dynamically generated prompts based on context
    └── Billing Guardrails Card
        └── Amber alert/warning context
```

---

## UI Composition & Guidelines

The sidebar is built strictly using `shadcn/ui` components to adhere to `coss-ui-ux` standards.

### Card Constraints (Flex Layout)
To avoid overlapping or content cropping inside flex-based scroll containers, the `Card` structures are explicitly composed with `flex flex-col`:

```tsx
<Card className="flex flex-col">
  <CardHeader className="pb-3">
    <CardTitle className="flex items-center gap-2 text-sm font-medium text-foreground">
      <Icon className="size-4 text-muted-foreground" />
      Title
    </CardTitle>
  </CardHeader>
  <CardContent className="flex flex-col gap-2">
    {/* Content */}
  </CardContent>
</Card>
```

### Action Handling
Action buttons use `sonner` toasts for immediate user feedback.

```tsx
import { toast } from "sonner"

const handleAction = (actionName: string) => {
  toast.success(`Action initiated: ${actionName}`, {
    description: "This feature will be connected to the AI agent in a future update."
  })
}
```

---

## Data Model

### Context Prop

The component takes a `context` prop of type `StaffBillingCopilotContext` to define the preloaded state:

```typescript
export type StaffBillingCopilotContext = {
  source: 'patient-search' | 'billing-dashboard';
  patientId?: string;
  patientName?: string;
  balanceDue?: number; // Represented in cents/paise
  currency?: string;
  insuranceStatus?: 'verified' | 'pending' | 'unverified';
  summary?: string;
};
```

---

## Formatting

### Currency Formatting
Amounts are passed in smallest currency units (e.g., paise for INR) and formatted safely:

```typescript
function formatCurrency(amount: number, currency: string = "INR"): string {
  const rupees = amount / 100
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency,
  }).format(rupees)
}
```

---

## Visual States

### Status Colors
- **Verified Insurance:** `success` variants (`bg-success/10 text-success border-success/20`)
- **Pending Insurance:** `warning` variants (`bg-warning/10 text-warning border-warning/20`)
- **Unverified Insurance:** `destructive` variants (`bg-destructive/10 text-destructive border-destructive/20`)
- **Quick Action Icons:**
  - Invoice: `chart-2`
  - Payment: `success`
  - Insurance: `primary`
- **Header badge:** informational/chart accent instead of raw `sky` palette classes
- **Guardrails card:** `warning` semantic tokens, not raw amber utilities

### Token Rule

This component should not use raw Tailwind palette families such as `sky`, `emerald`, `amber`, or `violet` in implementation code. Consume the runtime theme through semantic tokens or chart tokens only.

---

## Related Files

| File | Purpose |
|------|---------|
| `RightSidebarDrawer.tsx` | Parent container that toggles and mounts the sidebar |
| `StaffBillingCopilotSidebar.tsx` | Main component implementation |
| `components/ui/card.tsx` | Base primitive for layout blocks |
| `components/ui/badge.tsx` | Base primitive for status indicators |
| `components/ui/sonner.tsx` | Toast notification provider |

---

## Modification Checklist

- [ ] Use `shadcn/ui` components (`Card`, `Badge`) instead of raw HTML.
- [ ] Use `flex flex-col` on `Card` and `CardContent` to prevent flex children from shrinking.
- [ ] Implement `onClick` handlers for interactive elements using `sonner` toasts.
- [ ] Do not add a "close" (`X`) button to the header; the parent `RightSidebarDrawer` handles dismissing the drawer.
