# Components & Patterns

> Reusable UI primitives, forms, cards, overlays, tables, badges, and shared component composition.


---

## Source: README.md

# 04 Components and Patterns

Use this folder when the task is about reusable UI primitives, forms, cards, overlays, tables, badges, or shared component composition.

## Verified Against

- `apps/web/components.json`
- `apps/web-vite/app/components/ui/`
- `apps/web-vite/app/components/ui/button.tsx`
- `apps/web-vite/app/components/ui/card.tsx`
- `apps/web-vite/app/components/ui/field.tsx`
- `apps/web-vite/app/components/icons/phosphor.tsx`

## Current Inventory

`apps/web-vite/app/components/ui/` currently contains `39` files, including helper and test files. The main production primitives cover:

- form inputs: `input`, `textarea`, `select`, `checkbox`, `combobox`, `autocomplete`, `field`
- feedback and overlays: `alert`, `dialog`, `sheet`, `popover`, `tooltip`, `sonner`, `skeleton`
- data display: `card`, `table`, `badge`, `avatar`, `progress`, `responsive-chart-container`, `bento-grid`
- navigation and structure: `sidebar`, `tabs`, `breadcrumb`, `command`, `scroll-area`, `separator`

## Composition Rules

- Build from tokens upward. Components should consume the shared color and spacing system rather than defining their own.
- Prefer composition over prop explosion.
- Use `cn()` for conditional class assembly.
- Use built-in button, card, field, select, dialog, and sheet primitives before inventing new wrappers.

## Form Composition

The current shared form stack is `field.tsx`.

| Need | Use |
| --- | --- |
| form section wrapper | `FieldGroup` or `FieldSet` |
| one field row | `Field` |
| label | `FieldLabel` |
| helper text | `FieldDescription` |
| validation output | `FieldError` |

For new form docs, point to `field.tsx` before writing custom layout advice.

## Card and Surface Composition

- Use the shared `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, and `CardFooter` composition.
- Keep shell, content, and state treatment separate.
- Screen-specific shells such as the right drawer, admin sidebar, or platform sidebar belong in `screen-specs/`, not in this primitive inventory.

## Icon Contract

Import icons from `@/components/icons/phosphor`, not directly from `lucide-react`.

That wrapper preserves Lucide-style call sites while rendering the repo-standard Phosphor icon set configured in `components.json`.

## Common Checks

- If a reusable component uses hex colors or raw palette classes, it is off-contract.
- If a component only exists to restyle a built-in primitive, delete the abstraction pressure before adding more props.
- If a doc links a screen-level shell from this folder, move that link into `screen-specs/` or `reference-map/`.

## Related Docs

- [`./index.md`](./index.md) — Design system and shadcn compliance
- [`./left-sidebar.md`](./left-sidebar.md) — Shared left sidebar specification
- [`./screen-admin.md`](./screen-admin.md) — Right sidebar and admin settings


---

## Source: clinical-worklist-panel.md

# Clinical Worklist Panel

> **Component:** `ClinicalWorklistPanel`  
> **Location:** `src/features/dashboard/components/ClinicalWorklistPanel.tsx`  
> **Used In:** Provider dashboard (`/provider`)  
> **Last Updated:** 2026-03-17

---

## Overview

The Clinical Worklist Panel provides a connected master-detail interface for viewing patient lists and their visit details. **Note:** This component is currently used in the provider dashboard, not the admin dashboard.

---

## Architecture

```
ClinicalWorklistPanel
â”œâ”€â”€ Header (Patient's list + Visit details titles)
â”œâ”€â”€ PatientList (scrollable, selectable)
â””â”€â”€ VisitDetails (detail panel for selected patient)
```

---

## File Map

| Component | File Path |
|-----------|-----------|
| `ClinicalWorklistPanel` | `src/features/dashboard/components/ClinicalWorklistPanel.tsx` |
| `PatientList` | `src/features/dashboard/components/PatientList.tsx` |
| `VisitDetails` | `src/features/dashboard/components/VisitDetails.tsx` |

---

## Layout Specifications

### Container

```tsx
<div className="rounded-3xl border border-border bg-card p-6 shadow-soft lg:p-8">
  {/* Header + Content */}
</div>
```

### Header

```tsx
<div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-8">
  <div className="flex flex-1 items-center gap-4">
    <h2 className="text-lg font-semibold text-foreground">Patient&apos;s list</h2>
    <button className="flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-2 text-sm">
      Today
      <ChevronDown className="h-4 w-4" />
    </button>
  </div>
  <div className="flex-1">
    <h2 className="text-lg font-semibold text-foreground">Visit details</h2>
  </div>
</div>
```

### Content Area

```tsx
<div className="flex h-[488px] flex-col lg:flex-row">
  <div className="relative z-10 flex-1 overflow-x-visible overflow-y-auto scrollbar-hide">
    <PatientList onSelectPatient={setSelectedPatient} selectedPatientId={...} />
  </div>
  <div className="h-full flex-1">
    <VisitDetails patient={selectedPatient} ... />
  </div>
</div>
```

| Property | Value |
|----------|-------|
| Container height | `h-[488px]` |
| Layout | Flex row on desktop, column on mobile |
| PatientList | `flex-1`, scrollable |
| VisitDetails | `flex-1`, fills remaining space |

---

## PatientList Component

### Data Structure

```typescript
interface Patient {
  id: string
  name: string
  patientId: string
  age: number
  gender: 'Male' | 'Female' | 'Other'
  visitType: string
  time: string
  priority: 'critical' | 'high' | 'medium' | 'low'
  conditions: string[]
  lastChecked?: string
  lastCheckedLink?: string
  prescription?: { medication: string; dosage: string; frequency: string }[]
  observations?: string
}
```

### Mock Patients (8 total)

| Name | Type | Priority | Time |
|------|------|----------|------|
| Taigo Wilkinson | Emergency Visit | critical | 09:15 AM |
| Samantha Williams | Routine Check-Up | low | 09:15 AM |
| Amy White | Video Consultation | medium | 09:15 AM |
| Tyler Young | Report | high | 09:45 AM |
| Jessica Martinez | Follow-up | low | 10:00 AM |
| Marcus Johnson | Emergency Visit | critical | 10:15 AM |
| Elena Rodriguez | Video Consultation | medium | 10:30 AM |
| David Chen | Routine Check-Up | low | 11:00 AM |

### Visual States

#### Unselected Patient Card

```tsx
className="group flex items-center gap-4 p-4 pr-32 cursor-pointer
  bg-card hover:bg-muted border border-border hover:border-foreground/20
  rounded-2xl mr-4 z-0"
```

- Priority indicator: Left border line (destructive for critical)
- Avatar with visit type icon
- Name and visit type
- Time badge (absolute positioned right)

#### Selected Patient Card

```tsx
className="group flex items-center gap-4 p-4 pr-32 cursor-pointer
  bg-muted/50 backdrop-blur-[2px] border border-border border-r-0
  rounded-2xl rounded-r-none z-10 mr-0"
```

- No right border (connects to VisitDetails)
- Inverted corner decorations for smooth tab connection
- Slightly transparent background

### Priority Styling

| Priority | Left Border | Icon |
|----------|-------------|------|
| critical | `bg-destructive` | AlertCircle |
| high | `bg-border` | Clock |
| medium | `bg-border/70` | Clock |
| low | `bg-border/50` | CheckCircle2 |

### Visit Type Icons

| Visit Type | Icon | Background |
|------------|------|------------|
| Emergency Visit | Stethoscope | `bg-primary` |
| Routine Check-Up | ClipboardCheck | `bg-accent` |
| Video Consultation | Video | `bg-secondary-foreground` |
| Report | Plus | `bg-muted-foreground` |
| Follow-up | ClipboardCheck | `bg-secondary-foreground` |
| Consultation | Stethoscope | `bg-accent` |

---

## VisitDetails Component

### Container

```tsx
<div className="h-full p-6 flex flex-col gap-5 
  bg-muted/50 backdrop-blur-[2px] 
  border-border border-y border-r rounded-r-3xl">
```

### Sections

1. **Priority Badge** - Shows critical/high/medium/low with icon
2. **Patient Header** - Name, gender/age, patient ID
3. **Condition Badges** - Horizontal wrap of conditions
4. **Divider** - `h-px bg-border`
5. **Info Rows:**
   - Last Checked (with prescription link)
   - Observation (notes)
   - Prescription (medication list)
6. **View Full Profile Button** - Link to patient detail page

### Empty State

```tsx
<div className="h-full rounded-3xl flex items-center justify-center 
  bg-card border border-border">
  <Stethoscope className="h-6 w-6 text-muted-foreground" />
  <p className="text-muted-foreground text-sm">
    Select a patient to view details
  </p>
</div>
```

---

## Animation

Uses GSAP for smooth transitions when switching patients:

```typescript
// Animation sequence
1. Container opacity fade (0.8 â†’ 1)
2. Priority badge slide down (y: -5 â†’ 0)
3. Header fade in
4. Condition badges stagger fade
5. Info rows stagger slide (x: -5 â†’ 0)
```

Duration: 0.2s per element with staggered delays

---

## Usage Example

```tsx
import { ClinicalWorklistPanel } from '@/features/dashboard/components'

export default function ProviderDashboard() {
  return (
    <UniversalLayout persona="provider">
      <ClinicalWorklistPanel patientProfileBasePath="/patients" />
    </UniversalLayout>
  )
}
```

---

## Related Files

| File | Purpose |
|------|---------|
| `ClinicalWorklistPanel.tsx` | Main component |
| `PatientList.tsx` | Patient list with selection |
| `VisitDetails.tsx` | Detail panel |
| `InvertedCorner.tsx` | Decorative corner shapes for selected state |


---

> **Sidebar:** See [`./left-sidebar.md`](./left-sidebar.md) for the shared left sidebar specification.

---

## Source: right-sidebar.md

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
â”œâ”€â”€ action rail (`w-12`)
â”‚   â”œâ”€â”€ calendar toggle
â”‚   â”œâ”€â”€ clinical copilot toggle (provider)
â”‚   â”œâ”€â”€ billing copilot toggle (admin)
â”‚   â””â”€â”€ compliance copilot toggle (provider)
â””â”€â”€ floating drawer (`w-[480px]`, `right-14`)
    â”œâ”€â”€ CalendarSidebar
    â”œâ”€â”€ StaffBillingCopilotSidebar
    â”œâ”€â”€ ProviderClinicalCopilotSidebar
    â””â”€â”€ ProviderComplianceCopilotSidebar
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
| Drawer padding | `p-4` (16px Ã— 2) | 32px |
| Available width | 480px - 32px | 448px |
| Cell size | `--cell-size: 3.5rem` | 56px |
| 7 columns | 56px Ã— 7 | 392px |
| With gaps | ~8px gaps | ~448px |
| Aspect ratio | width â‰ˆ height | Square |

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


---

## Source: staff-billing-copilot.md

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
â”œâ”€â”€ Header
â”‚   â”œâ”€â”€ Badge ("Billing copilot" with Sparkles icon)
â”‚   â”œâ”€â”€ Title ("Billing operations support")
â”‚   â””â”€â”€ Description (Source context label)
â””â”€â”€ Scrollable Content (flex-1 overflow-y-auto)
    â”œâ”€â”€ Patient Billing Context Card
    â”‚   â”œâ”€â”€ Patient Name & ID
    â”‚   â”œâ”€â”€ Current Balance (formatted in INR)
    â”‚   â””â”€â”€ Insurance Status Badge
    â”œâ”€â”€ Quick Actions Card
    â”‚   â”œâ”€â”€ Create invoice button
    â”‚   â”œâ”€â”€ Process payment button
    â”‚   â””â”€â”€ Verify insurance button
    â”œâ”€â”€ Prepared Context Card
    â”‚   â””â”€â”€ Summary of preloaded data
    â”œâ”€â”€ Suggested Tasks Card
    â”‚   â””â”€â”€ Dynamically generated prompts based on context
    â””â”€â”€ Billing Guardrails Card
        â””â”€â”€ Amber alert/warning context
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


---

## Source: tab-bar.md

# Patient Tab Bar

- Location: `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- Type: Expo Router `NativeTabs` component (`expo-router/unstable-native-tabs`)
- Owning feature: navigation

## Purpose

Primary navigation for the patient mobile app. Provides persistent access to the 5 main sections of the app using native-style tabs with Phosphor icons and haptic feedback.

## Tab Configuration

| Tab Name | Route | Icon (default) | Icon (selected) | Description |
|----------|-------|----------------|-----------------|-------------|
| Home | `index` | `House` | `House` (fill) | Dashboard with quick actions |
| Appointments | `appointments` | `CalendarBlank` | `CalendarBlank` (fill) | Upcoming/past appointments |
| Records | `records` | `FolderOpen` | `FolderOpen` (fill) | Medical records & clinical summary |
| Care | `care` | `Heart` | `Heart` (fill) | Care hub (messages, AI, voice, emergency) |
| Profile | `profile` | `UserCircle` | `UserCircle` (fill) | Settings, billing, compliance |

## Visual Design

- **Active tint**: `patientPersona.accent` (primary brand color)
- **Inactive tint**: `mobileColorTokens.mutedForeground` (gray)
- **Label style**: 12px, font-weight 600
- Icons sourced from `phosphor-react-native` with `weight="fill"` when selected
- Light haptic feedback on tab press via `expo-haptics`

## Code Reference

```tsx
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { House, CalendarBlank, FolderOpen, Heart, UserCircle } from 'phosphor-react-native';

<NativeTabs
  tintColor={patientPersona.accent}
  iconColor={{
    default: mobileColorTokens.mutedForeground,
    selected: patientPersona.accent,
  }}
  labelStyle={{ default: { fontSize: 12, fontWeight: '600', ... }, selected: { ... } }}
  screenListeners={{ tabPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light) }}
>
  <NativeTabs.Trigger name={PATIENT_ROUTES.HOME}>...</NativeTabs.Trigger>
  <NativeTabs.Trigger name={PATIENT_ROUTES.APPOINTMENTS}>...</NativeTabs.Trigger>
  <NativeTabs.Trigger name={PATIENT_ROUTES.RECORDS}>...</NativeTabs.Trigger>
  <NativeTabs.Trigger name={PATIENT_ROUTES.CARE}>...</NativeTabs.Trigger>
  <NativeTabs.Trigger name={PATIENT_ROUTES.PROFILE}>...</NativeTabs.Trigger>
</NativeTabs>
```

## Platform Considerations

- `NativeTabs` provides native iOS tab bar appearance and behavior
- Tab bar respects safe areas automatically via `SafeAreaView` context
- Haptics gracefully degrade on simulator (swallowed silently)
- No custom Android/iOS differences beyond `NativeTabs` defaults

## Navigation State

- Tab state persists during navigation within the app
- Stack screens (booking, billing, etc.) push over the tab bar (tab bar hidden)
- Return to tabs via `router.back()` or hardware back button
- Care tab contains its own stack (messages, AI) while keeping the tab bar visible

## Related Docs

- [`../README.md`](../README.md) - Patient persona overview
- [`../../mobile-shared.md`](../../mobile-shared.md) - Mobile navigation patterns


---

## Source: tab-bar.md

# Staff Tab Bar

- Location: `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- Type: Expo Router `NativeTabs` from `expo-router/unstable-native-tabs`
- Owning feature: navigation

## Purpose

Primary navigation for the staff mobile app using the native tab bar (SDK 55+). Provides hardware-accelerated, platform-native tab switching with SF Symbols on iOS and Material Symbols on Android.

## Tab Configuration

| Tab Name | Route | Label | iOS Icon (sf) | Android Icon (md) | Description |
|----------|-------|-------|---------------|-------------------|-------------|
| Rounds | `index` | "Rounds" | `clipboard.fill` | `assignment` | Ward overview and bed status |
| Tasks | `tasks` | "Tasks" | `checkmark.square.fill` | `check_box` | Assigned tasks list |
| Schedule | `schedule` | "Schedule" | `calendar` | `calendar_today` | Today's schedule/timeline |
| Alerts | `alerts` | "Alerts" | `bell.fill` | `notifications` | Critical notifications |
| Profile | `profile` | "Profile" | `person.crop.circle.fill` | `account_circle` | Staff profile and sign out |

## Visual Design

- **Tint color**: Staff persona accent color (`mobilePersonas.staff.accent`)
- **Badge background**: Staff accent (normal) or destructive red (when urgent alerts present)
- **Haptics**: Light impact on every tab press via `expo-haptics`

## Badge Counts

| Tab | Source | Behavior |
|-----|--------|----------|
| Tasks | `useTaskBadgeCount()` | Shows pending task count; hidden at 0; capped at "99+" |
| Alerts | `useAlertBadgeCount()` | Shows active alert count; hidden at 0; capped at "99+"; badge turns emergency-red when urgent alerts exist |

## Code Reference

```tsx
<NativeTabs
  tintColor={staffPersona.accent}
  badgeBackgroundColor={hasEmergency ? mobileColorTokens.destructive : staffPersona.accent}
  screenListeners={{
    tabPress: () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    },
  }}
>
  <NativeTabs.Trigger name="index">
    <NativeTabs.Trigger.Icon sf="clipboard.fill" md="assignment" />
    <NativeTabs.Trigger.Label>Rounds</NativeTabs.Trigger.Label>
  </NativeTabs.Trigger>

  <NativeTabs.Trigger name="tasks">
    <NativeTabs.Trigger.Icon sf="checkmark.square.fill" md="check_box" />
    <NativeTabs.Trigger.Label>Tasks</NativeTabs.Trigger.Label>
    {taskBadge != null && (
      <NativeTabs.Trigger.Badge>{taskBadge}</NativeTabs.Trigger.Badge>
    )}
  </NativeTabs.Trigger>

  <NativeTabs.Trigger name="schedule">
    <NativeTabs.Trigger.Icon sf="calendar" md="calendar_today" />
    <NativeTabs.Trigger.Label>Schedule</NativeTabs.Trigger.Label>
  </NativeTabs.Trigger>

  <NativeTabs.Trigger name="alerts">
    <NativeTabs.Trigger.Icon sf="bell.fill" md="notifications" />
    <NativeTabs.Trigger.Label>Alerts</NativeTabs.Trigger.Label>
    {alertBadge != null && (
      <NativeTabs.Trigger.Badge>{alertBadge}</NativeTabs.Trigger.Badge>
    )}
  </NativeTabs.Trigger>

  <NativeTabs.Trigger name="profile">
    <NativeTabs.Trigger.Icon sf="person.crop.circle.fill" md="account_circle" />
    <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
  </NativeTabs.Trigger>
</NativeTabs>
```

## Platform Considerations

- `NativeTabs` uses the platform native tab bar (UITabBarController on iOS, BottomNavigationView on Android)
- Icons must use SF Symbol names on iOS and Material Symbol names on Android
- Safe area insets handled automatically by the native component
- Text labels scale with system font size settings

## Navigation State

- Tab state persists during navigation within the app
- Stack screens (patient detail, scan, etc.) push over the tab bar (tab bar hidden)
- Return to tabs via `router.back()` or hardware back button
- **Scan is NOT a tab** â€” it was moved to `/scan` as a stack screen accessible via FAB/header icon

## Related Docs

- [`../README.md`](../README.md) - Staff persona overview
- [`../../mobile-shared.md`](../../mobile-shared.md) - Mobile navigation patterns
