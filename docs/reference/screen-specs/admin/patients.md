# Admin Patients Screen Specification

> **Route:** `/patients`, `/patients/:id`, `/patients/new`  
> **Layout:** `UniversalLayout persona="admin"`  
> **RightSidebar:** No  
> **Last Updated:** 2026-03-16

---

## Overview

Comprehensive patient management interface with list view, detailed patient profiles, and new patient registration. Uses full-width layout for maximum data density.

---

## Screen Variants

### 1. Patients Index (`/patients`)

List view with search, filters, and quick actions.

### 2. Patient Detail (`/patients/:id`)

Full patient profile with tabbed content (Clinical History, Visit Details).

### 3. New Patient (`/patients/new`)

Registration form for new patient intake.

---

## Architecture

```
PatientsIndexPageContent (/patients)
├── PatientHeader (breadcrumb, title, actions)
├── Search & Filter Bar
├── Data Table
│   ├── Patient rows
│   ├── Status badges
│   └── Action buttons
└── Pagination

PatientDetailsPageContent (/patients/:id)
├── PatientHeader (breadcrumb, name, actions)
├── Layout Grid (grid-cols-[320px_1fr])
│   ├── Left Sidebar (sticky)
│   │   ├── PatientProfileCard (avatar, demographics)
│   │   ├── PatientInfoCard (contact, insurance)
│   │   ├── PatientAllergiesCard (severity badges)
│   │   └── PatientHistoryCard (visit timeline)
│   └── Main Content (tabbed)
│       ├── Clinical History Tab
│       │   ├── HealthBodySystems
│       │   ├── HeartRateChart
│       │   ├── WeightChart
│       │   └── RecentDocuments
│       └── Visit Details Tab
│           ├── VisitSummary
│           ├── ExaminationCard
│           └── LabResults

NewPatientPageContent (/patients/new)
├── PageHeader (title: "New Patient")
└── PatientForm (multi-section)
```

---

## File Map

| Component | File Path |
|-----------|-----------|
| `PatientsIndexPageContent` | `src/features/patients/pages/PatientsIndexPageContent.tsx` |
| `PatientDetailsPageContent` | `src/features/patients/pages/PatientDetailsPageContent.tsx` |
| `NewPatientPageContent` | `src/features/patients/pages/NewPatientPageContent.tsx` |
| `PatientHeader` | `src/features/patients/components/PatientHeader.tsx` |
| **Sidebar Cards** | `src/features/patients/components/sidebar/` |
| `PatientProfileCard` | `sidebar/PatientProfileCard.tsx` |
| `PatientInfoCard` | `sidebar/PatientInfoCard.tsx` |
| `PatientAllergiesCard` | `sidebar/PatientAllergiesCard.tsx` |
| `PatientHistoryCard` | `sidebar/PatientHistoryCard.tsx` |
| **Clinical Components** | `src/features/patients/components/clinical/` |
| `HealthBodySystems` | `clinical/HealthBodySystems.tsx` |
| `HeartRateChart` | `clinical/HeartRateChart.tsx` |
| `WeightChart` | `clinical/WeightChart.tsx` |
| **Visit Components** | `src/features/patients/components/visit/` |
| `VisitSummary` | `visit/VisitSummary.tsx` |
| `ExaminationCard` | `visit/ExaminationCard.tsx` |
| `LabResults` | `visit/LabResults.tsx` |

---

## Layout Specifications

### Patient Detail Layout Grid

```tsx
<div className="grid grid-cols-[320px_1fr] gap-6">
  {/* Left Sidebar */}
  <aside className="sticky top-24 space-y-6">
    {/* Sidebar cards */}
  </aside>
  
  {/* Main Content */}
  <main>
    {/* Tabbed content */}
  </main>
</div>
```

| Element | Value |
|---------|-------|
| Sidebar width | 320px (`grid-cols-[320px_1fr]`) |
| Gap | 24px (`gap-6`) |
| Sidebar position | `sticky top-24` |
| Main content | `flex-1` |

---

## Sidebar Cards

### PatientProfileCard

| Element | Styling |
|---------|---------|
| Container | `bg-card rounded-2xl border border-border p-5 shadow-sm` |
| Avatar | Large, centered |
| Name | `text-lg font-semibold text-foreground` |
| Demographics | `text-sm text-muted-foreground` |
| Patient ID | Badge |

### PatientInfoCard

| Section | Content |
|---------|---------|
| Contact | Phone, email, address |
| Insurance | Provider, policy number |
| Emergency | Contact name, relationship, phone |

### PatientAllergiesCard

| Severity | Color |
|----------|-------|
| Severe | `text-destructive` |
| Moderate | `text-warning` |
| Mild | `text-muted-foreground` |

### PatientHistoryCard

| Element | Description |
|---------|-------------|
| Timeline | Vertical with dots |
| Visit items | Date, type, provider |
| Scrollable | Within card bounds |

---

## Clinical Tab Components

### HealthBodySystems

Grid layout showing body systems status:
- Cardiovascular
- Respiratory
- Neurological
- Gastrointestinal
- Musculoskeletal
- Endocrine

| Property | Value |
|----------|-------|
| Layout | `grid grid-cols-2 lg:grid-cols-3 gap-4` |
| Card | `bg-card rounded-xl border border-border p-4` |
| Status | Color-coded indicator |

### HeartRateChart (Recharts)

| Property | Value |
|----------|-------|
| Type | Line chart |
| Data | Heart rate over time |
| Color | `--chart-1` |
| Grid | `strokeDasharray="3 3"` |

### WeightChart (Recharts)

| Property | Value |
|----------|-------|
| Type | Area chart |
| Data | Weight tracking |
| Color | `--chart-2` |
| Fill | Gradient opacity |

---

## Visit Tab Components

### VisitSummary

| Element | Content |
|---------|---------|
| Visit type | Badge (In-person, Telehealth) |
| Date/Time | Formatted |
| Chief complaint | Text |
| Provider | Name, role |
| Status | Badge (Completed, In Progress) |

### ExaminationCard

| Section | Content |
|---------|---------|
| Vitals | BP, HR, Temp, SpO2 |
| Physical exam | System-by-system findings |
| Assessment | Summary |

### LabResults

| Column | Description |
|--------|-------------|
| Test Name | Lab test name |
| Result | Numeric value |
| Reference Range | Normal values |
| Status | Abnormal flag |
| Date | Collected date |

---

## Card Shell (Standard)

```tsx
<div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
  {/* Content */}
</div>
```

| Property | Value |
|----------|-------|
| Background | `bg-card` |
| Border | `border-border` |
| Radius | `rounded-2xl` (16px) |
| Padding | `p-5` (20px) |
| Shadow | `shadow-sm` |

---

## Tab Styling

```tsx
// Active tab
"bg-foreground text-background rounded-lg"

// Inactive tab
"text-muted-foreground hover:bg-muted rounded-lg"
```

---

## Color Tokens

| Token | Usage |
|-------|-------|
| `bg-card` | Card backgrounds |
| `bg-background` | Page background |
| `text-foreground` | Primary text |
| `text-muted-foreground` | Secondary text |
| `text-destructive` | Severe allergies, abnormal labs |
| `--chart-1` to `--chart-5` | Chart colors |

---

## Responsive Behavior

| Breakpoint | Layout |
|------------|--------|
| Desktop (>=1024px) | 320px sidebar + main content |
| Tablet (<1024px) | Sidebar stacks above content |
| Mobile (<768px) | Full-width, collapsible sections |

---

## Data Integration

| Component | Data Source |
|-----------|-------------|
| Patient List | tRPC `patients.list` |
| Patient Detail | tRPC `patients.getById` |
| Clinical History | tRPC `patients.getClinicalHistory` |
| Charts | tRPC `patients.getVitals` |
| Visit Details | tRPC `visits.getById` |

---

## Related Files

| File | Purpose |
|------|---------|
| `PatientsIndexPageContent.tsx` | Patient list page |
| `PatientDetailsPageContent.tsx` | Patient detail page |
| `PatientHeader.tsx` | Shared header component |
| `sidebar/PatientProfileCard.tsx` | Profile card |
| `sidebar/PatientAllergiesCard.tsx` | Allergies display |
| `clinical/HealthBodySystems.tsx` | Body systems grid |
| `clinical/HeartRateChart.tsx` | HR chart |
| `visit/VisitSummary.tsx` | Visit overview |
| `lib/patientApi.ts` | API integration |

---

## Modification Checklist

- [ ] Maintain 320px sidebar width
- [ ] Keep `sticky top-24` for sidebar
- [ ] Use semantic tokens for severity colors
- [ ] Charts use `--chart-*` CSS variables
- [ ] Test tab switching behavior
- [ ] Run `pnpm nx run web:build` to verify
