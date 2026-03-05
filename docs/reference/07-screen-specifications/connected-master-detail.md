# Connected Master-Detail Card Specification
Last Updated: 2026-02-26


> **Files:**
>
> - `src/features/dashboard/components/PatientList.tsx` — Master list
> - `src/features/dashboard/components/VisitDetails.tsx` — Detail panel
> - `src/app/(dashboard)/dashboard/page.tsx` — Composition
>   **Last Updated:** February 2026

---

## Overview

A single shared card wrapping a scrollable patient list (Master) and a detail panel (Detail). The selected patient visually connects to the Detail via shared glassmorphism styling, creating a seamless navigation metaphor.

---

## Wrapper Card

```tsx
<div className="bg-card rounded-3xl border-border p-10">
  <div className="flex h-[485px] gap-0">
    <PatientList ... />
    <VisitDetails ... />
  </div>
</div>
```

| Property     | Value           | Notes                          |
| ------------ | --------------- | ------------------------------ |
| Background   | `bg-card`       | Semantic card surface          |
| Border       | `border-border` | Semantic border                |
| Radius       | `rounded-3xl`   | 24px, consistent with bento    |
| Padding      | `p-10`          | 40px internal spacing          |
| Inner height | `h-[485px]`     | Fixed, fits 6 visible patients |
| Inner layout | `flex gap-0`    | No gap, seamless connection    |

---

## Color System

### Normal State

- Card: `bg-card` with `border-border`
- Text: `text-foreground`, `text-muted-foreground`

### Selected State (Glassmorphism)

- Background: `bg-zinc-700/80 backdrop-blur-xl`
- Text: light-on-dark (`text-white`, `text-zinc-200`, `text-zinc-400`)
- Shared styling between selected PatientList item and VisitDetails panel

---

## Concave Corners

Inverted corners (16px radius) create a tab-like transition between selected item and Detail panel:

| Position    | Concave Corners             |
| ----------- | --------------------------- |
| First item  | Bottom concave only         |
| Middle item | Both top and bottom concave |
| Last item   | Top concave only            |

VisitDetails left-side rounding is dynamic based on selected patient position.

---

## PatientList (Master)

### Layout

| Measurement      | Value             | Notes                          |
| ---------------- | ----------------- | ------------------------------ |
| Width            | Fixed proportion  | Left side of `flex` container  |
| Scroll           | `overflow-y-auto` | Hidden scrollbar               |
| Visible items    | 6                 | Remaining accessible by scroll |
| Total mock items | 8                 | Mock patient data              |

### Patient Card

| Element     | Styling                           |
| ----------- | --------------------------------- |
| Default BG  | `bg-card` or transparent          |
| Selected BG | `bg-zinc-700/80 backdrop-blur-xl` |
| Priority    | Thin left border indicator        |
| Critical    | `border-l-2 border-red-400`       |
| High        | `border-l-2 border-zinc-400`      |
| Medium      | `border-l-2 border-zinc-300`      |
| Low         | `border-l-2 border-zinc-200`      |

### Content

- Avatar with initials
- Patient name + age/gender
- Condition snippet
- Visit type badge
- Time indicator

---

## VisitDetails (Detail)

### Layout

| Measurement | Value                                                |
| ----------- | ---------------------------------------------------- |
| Background  | `bg-zinc-700/80 backdrop-blur-xl` (matches selected) |
| Text        | `text-white`, `text-zinc-200`, `text-zinc-400`       |
| Rounding    | Dynamic left-side based on selection position        |

### Content Sections

- Patient summary header
- Conditions list
- Prescriptions
- Observations / notes

---

## Dependencies

```typescript
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
```

---

## Key Modifications History

1. **Unified Card Wrapper**: Both panels wrapped in single `bg-card rounded-3xl border-border p-10`
2. **Selected State**: Changed to `bg-zinc-700/80 backdrop-blur-xl` glassmorphism
3. **Concave Corners**: Added 16px inverted corners at connection points
4. **Light-on-Dark Text**: VisitDetails uses white/zinc text hierarchy
5. **Fixed Height**: Container set to `h-[485px]` for 6 visible cards
6. **File Relocation (Feb 2026)**: Moved from `src/components/dashboard/` to `src/features/dashboard/components/`

---

## Modification Checklist

- [ ] Maintain consistent `bg-zinc-700/80 backdrop-blur-xl` between selected patient and detail panel
- [ ] Ensure concave corner position matches selected patient index
- [ ] Test scroll behavior with hidden scrollbar
- [ ] Verify light-on-dark text contrast in VisitDetails
- [ ] Run `bun run build` to check for errors

