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
├── Header (Patient's list + Visit details titles)
├── PatientList (scrollable, selectable)
└── VisitDetails (detail panel for selected patient)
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
1. Container opacity fade (0.8 → 1)
2. Priority badge slide down (y: -5 → 0)
3. Header fade in
4. Condition badges stagger fade
5. Info rows stagger slide (x: -5 → 0)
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
