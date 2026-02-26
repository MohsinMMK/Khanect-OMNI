# Patient Detail Page Specification
Last Updated: 2026-02-26


> **Files:**
>
> - `src/features/patients/pages/PatientDetailsPageContent.tsx` — Page composition
> - `src/features/patients/components/PatientHeader.tsx` — Header bar
> - `src/features/patients/components/sidebar/` — Context sidebar cards
> - `src/features/patients/components/clinical/` — Clinical history widgets
> - `src/features/patients/components/visit/` — Visit detail widgets
>   **Last Updated:** February 2026

---

## Overview

A responsive patient detail page with a persistent left context sidebar and tabbed main content area. Provides comprehensive patient information including clinical history, visit details, and sidebar quick-reference cards.

---

## Architecture

```
PatientDetailsPageContent
├── PatientHeader (breadcrumb, patient name, actions)
├── Layout Grid (grid-cols-[320px_1fr], gap-6)
│   ├── Left Sidebar (sticky)
│   │   ├── PatientProfileCard (avatar, name, demographics)
│   │   ├── PatientInfoCard (contact, insurance, emergency)
│   │   ├── PatientAllergiesCard (allergy list with severity)
│   │   ├── AllergiesCard (alternative view)
│   │   └── PatientHistoryCard (timeline of visits)
│   └── Main Content (tabbed)
│       ├── Clinical History Tab
│       │   ├── HealthBodySystems (body systems overview)
│       │   ├── HeartRateChart (Recharts line chart)
│       │   ├── WeightChart (Recharts area chart)
│       │   ├── RecentDocuments (document list)
│       │   └── RecentFiles (file attachments)
│       └── Visit Details Tab
│           ├── VisitSummary (current visit overview)
│           ├── ExaminationCard (examination findings)
│           └── LabResults (lab result table)
```

---

## File Map

### Sidebar Components (`src/features/patients/components/sidebar/`)

- `PatientProfileCard.tsx` — Avatar, name, age, gender, ID
- `PatientInfoCard.tsx` — Contact details, insurance, emergency contact
- `PatientAllergiesCard.tsx` — Allergy list with severity badges
- `AllergiesCard.tsx` — Alternative allergies display
- `PatientHistoryCard.tsx` — Visit history timeline
- `DiagnosisHistory.tsx` — Diagnosis history list
- `placeholders.tsx` — Placeholder/skeleton components

### Clinical Components (`src/features/patients/components/clinical/`)

- `HealthBodySystems.tsx` — Body systems grid
- `HeartRateChart.tsx` — Line chart for heart rate trends
- `WeightChart.tsx` — Area chart for weight tracking
- `RecentDocuments.tsx` — Recent document list
- `RecentFiles.tsx` — File attachment viewer

### Visit Components (`src/features/patients/components/visit/`)

- `VisitSummary.tsx` — Current visit overview
- `ExaminationCard.tsx` — Examination findings display
- `LabResults.tsx` — Lab result data table

### Pages

- `PatientDetailsPageContent.tsx` — Full detail page composition
- `PatientsIndexPageContent.tsx` — Patient list/index page

---

## Styling Rules

### Card Shell (Standard)

```
bg-card rounded-2xl border border-border p-5 shadow-sm
```

### Sidebar Cards

- Light background: `bg-card`
- Borders: `border-border`
- Radius: `rounded-2xl` (16px)
- Allergy severity uses `text-destructive` for severe, `text-muted-foreground` for mild

### Main Content Cards

- Same `bg-card rounded-2xl border border-border` shell
- Charts use `--chart-1` through `--chart-5` CSS variables
- Tab active state: `bg-foreground text-background`
- Tab inactive state: `text-muted-foreground hover:bg-muted`

### Color Tokens

- Page background: `bg-background`
- Cards: `bg-card`
- Text: `text-foreground`, `text-muted-foreground`
- Borders: `border-border`
- Critical/severe: `text-destructive`

---

## Key Modifications History

1. **Semantic Token Migration**: Replaced `bg-cream` → `bg-background`, `bg-white` → `bg-card`
2. **Accent Color Removal**: Removed hardcoded pink/green/yellow accents, using semantic tokens
3. **Sidebar Cards Conversion**: Converted from hardcoded hex/zinc values to semantic tokens
4. **File Relocation (Feb 2026)**: Moved from `src/components/` to `src/features/patients/`

---

## Modification Checklist

- [ ] Use semantic tokens only — no hardcoded hex or zinc color values
- [ ] Maintain grid layout `grid-cols-[320px_1fr]` for sidebar + content
- [ ] Left sidebar should be `sticky top-24`
- [ ] Charts must use `--chart-*` CSS variables
- [ ] Run `bun run build` to check for errors

