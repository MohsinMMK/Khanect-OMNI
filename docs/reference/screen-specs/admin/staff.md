# Admin Staff Management Screen Specification

> **Route:** `/staff`  
> **Layout:** `UniversalLayout persona="admin"`  
> **RightSidebar:** No  
> **Last Updated:** 2026-03-21

---

## Overview

The Admin Staff Management screen provides a comprehensive view of all hospital personnel, split into "Doctor Staff" and "General Staff". It features a tabular data view with interactive badges for working days, department assignments, and employment types. It utilizes interactive shadcn components for extensive inline filtering and entity creation without navigating away from the page.

---

## Architecture

```
StaffPage
└── StaffPageContent
    ├── Tabs (Doctor Staff / General Staff)
    │   ├── TabsList (variant="line")
    │   └── TabsContent
    │       ├── StaffHeader (Count, Label)
    │       │   ├── Popover (Filters)
    │       │   └── AddStaffSheet (Drawer/Sheet)
    │       └── StaffTable
    │           └── StaffRow (per staff member)
```

---

## File Map

| Component | File Path |
|-----------|-----------|
| `StaffPage` | `src/app/(dashboard)/staff/page.tsx` |
| `StaffPageContent` | `src/features/staff/components/StaffPageContent.tsx` |

---

## Layout Specifications

### Tabs Navigation

Uses standard `shadcn` Tabs with `variant="line"`.

```tsx
<Tabs defaultValue="doctors">
  <TabsList variant="line" className="mb-6">
    <TabsTrigger value="doctors">Doctor Staff</TabsTrigger>
    <TabsTrigger value="general">General Staff</TabsTrigger>
  </TabsList>
  {/* Content */}
</Tabs>
```

### Staff Header & Actions

Displays the count, category icon, and primary actions. Uses advanced `shadcn` overlays for interactions.

| Element | Description |
|---------|-------------|
| Icon | `Stethoscope` with `bg-primary/10` and `text-primary` |
| Count | Tabular numbers, large font (`text-lg font-semibold`) |
| Filters | Opens a `Popover` containing a robust filtering form |
| Add Button | Opens the `AddStaffSheet` drawer |

#### Filters Popover
A rich floating menu triggered by the "Filters" button.
- **Header:** Title with an "X" dismissal button.
- **Fields:** "Employment Type" (`Select`) and "Department" (`Input`), each featuring a quick "Clear" action.
- **Footer:** Distinct "Reset" (outline) and "Apply Now" (primary) buttons.

#### AddStaffSheet Drawer
A sleek, `672px`-wide floating side panel built on `shadcn`'s `<Sheet>`.
- **Layout:** Escapes default `SheetContent` padding by applying `p-0 gap-0`, providing full edge-to-edge control.
- **Spacing:** Features custom floating UI offsets (`inset-y-3 right-3`) and a dynamic height `h-[calc(100%-24px)]` so it hovers cleanly over the dashboard.
- **Form UI:** Divided into "Personal Details" and "Professional Details".
- **Inputs:** Replaces raw HTML tags with accessible `shadcn` components (`Select`, `Checkbox`, `Input`, `Label`). Working days are handled via interactive checkboxes.

### Staff Table Columns

| Column | Description | Component |
|--------|-------------|-----------|
| Checkbox | Selection | `<input type="checkbox" />` |
| Name | Avatar, Name, Specialty | `<Avatar>`, text block |
| Contact | Phone, Email | Text block (email in `text-primary`) |
| Working Days | 7-day indicator pills | `<WorkingDays>` |
| Department | Assigned departments | `<DepartmentTags>` |
| Type | Full-time/Part-time | `<TypeBadge>` |
| Actions | Context menu | `<Menu>` with `<MoreVertical>` |

---

## Sub-Components Styling

### WorkingDays

A row of 7 circular indicators representing Sunday-Saturday.
- **Active (true):** `bg-primary/15 text-primary`
- **Inactive (false):** `bg-muted text-muted-foreground/40`

### DepartmentTags

Displays up to 2 departments and counts the overflow.
- **Visible:** Comma-separated text (`text-foreground/80`)
- **Overflow:** `+{count}` text (`text-primary font-medium`)

### TypeBadge

- **Full-time:** `bg-chart-2/15 text-chart-2`
- **Part-time:** `bg-warning/15 text-warning-foreground`

---

## Data Structure

```typescript
interface StaffMember {
  id: string
  name: string
  specialty: string
  phone: string
  email: string
  workingDays: boolean[] // [Sun, Mon, Tue, Wed, Thu, Fri, Sat]
  departments: string[]
  type: "full-time" | "part-time"
}
```

---

## Interaction Points

- **Row Menu:** `MoreVertical` opens a `MenuPopup` with:
  - View Profile
  - Edit Details
  - Manage Schedule

---

## Modification Checklist

- [ ] Ensure any new tabs follow the `variant="line"` style.
- [ ] Maintain consistent `Avatar` initials logic via `getInitials()`.
- [ ] Maintain table responsiveness (consider overflow scrolling for mobile).
- [ ] Utilize the `coss-ui-ux` principles (subtle backgrounds, primary text for accents).