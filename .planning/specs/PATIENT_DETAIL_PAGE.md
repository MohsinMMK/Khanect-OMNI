# Patient Detail Page Documentation

> **File:** `src/app/(dashboard)/patients/[id]/page.tsx`
> **Last Updated:** February 2026

---

## Overview

The Patient Detail Page is a comprehensive dashboard for viewing individual patient medical records. It implements a grid-based layout with a persistent context sidebar and a tabbed main content area for switching between clinical history and current visit details.

**Key Features:**

- Responsive Grid Layout (Stack on mobile, Side-by-side on LG screens)
- Persistent Patient Context Sidebar
- Tabbed Interface (Clinical History vs. Current Visit)
- Data Visualization using Recharts
- Component-based widget architecture

---

## Page Structure

```
PatientPage (grid-cols-1 xl:grid-cols-[340px_1fr], gap-8)
├── Left Sidebar (flex-col, gap-6)
│   ├── Breadcrumbs Header (<- All patients | ID - Name)
│   ├── PatientProfileCard (Avatar, Name, ID)
│   ├── PatientInfoCard (Demographics)
│   ├── PatientAllergiesCard (Count & Badges)
│   └── PatientHistoryCard (Timeline)
└── Main Content (flex-col, gap-8)
    ├── Page Header
    │   ├── Title ("11H-Emergency visit")
    │   └── Status Badge (In progress 02:15)
    └── Tabs (Clinical History | Visit Details)
        ├── TabsList (Navigation Bar)
        └── TabsContent
            ├── Clinical History Tab
            │   ├── HealthBodySystems (Progress Bars)
            │   ├── HeartRateChart (Line Chart)
            │   ├── WeightChart (Bar Chart)
            │   └── RecentDocuments (File List)
            └── Visit Details Tab
                ├── VisitSummary (Complains, Observation)
                ├── LabResults (Metric Cards)
                └── ExaminationCard (Highlighted Note)
```

---

## Component Details

### 1. Left Sidebar Components

Located in: `src/components/dashboard/patients/sidebar/`

| Component              | Description                      | Key Props                           |
| :--------------------- | :------------------------------- | :---------------------------------- |
| `PatientProfileCard`   | Main identity card with avatar.  | `name`, `id`, `avatar`              |
| `PatientInfoCard`      | Green card for demographics.     | `gender`, `dob`, `phone`, `address` |
| `PatientAllergiesCard` | Lists known allergies.           | `items` (array)                     |
| `PatientHistoryCard`   | Chronological list of diagnoses. | `history` (array)                   |

### 2. Clinical History Widgets

Located in: `src/components/dashboard/patients/clinical/`

| Component           | Description                        | key Props                                |
| :------------------ | :--------------------------------- | :--------------------------------------- |
| `HealthBodySystems` | Visual scored progress bars.       | `systems` (Array<{name, score, status}>) |
| `HeartRateChart`    | Line chart visualizing BPM trends. | `data` (Array<{time, bpm}>)              |
| `WeightChart`       | Bar chart tracking weight changes. | `data` (Array<{month, weight}>)          |
| `RecentDocuments`   | List of downloadable files.        | `documents` (Array<{name, size, type}>)  |

### 3. Visit Details Widgets

Located in: `src/components/dashboard/patients/visit/`

| Component         | Description                               | Key Props                                |
| :---------------- | :---------------------------------------- | :--------------------------------------- |
| `VisitSummary`    | Badges for complaints & text observation. | `complaints`, `observation`              |
| `LabResults`      | Individual cards for key lab metrics.     | `results` (Array<{name, value, status}>) |
| `ExaminationCard` | Highlighted "Sticky Note" style card.     | `exam` (Object<{doctor, notes}>)         |

---

## Data Integration

**Source:** `src/components/dashboard/patients/mock-data.ts`

The page uses a unified `patientData` object that matches the prop interfaces of all child components.

```typescript
export const patientData = {
  id: "PA-8054",
  name: "Shawn J. Bennie",
  // ... nested objects for each section
  clinicalHistory: { ... },
  currentVisit: { ... }
};
```

---

## Styling Reference

### Colors

- **Page Background:** `bg-cream` (#F5F3EE)
- **Card Background:** `bg-white` (Except special cards)
- **Accents:**
  - Pink: `#F5B8DB` (Heart Rate, Profile)
  - Green: `#9AAB63` (Info Card, Health Status)
  - Yellow: `#F5D867` (Examination Card)

### Typography

- **Headings:** Semibold, `text-foreground`
- **Body:** `text-sm`, `text-muted-foreground` for secondary info

---

## Modification Checklist

When adding new patient data widgets:

- [ ] Create component in appropriate subfolder (`clinical` or `visit`)
- [ ] Update `mock-data.ts` to include new data fields
- [ ] Add interface definition in component file
- [ ] Import and place in `TabsContent` in `page.tsx`
- [ ] Ensure `rounded-2xl` and `shadow-sm` on container for consistency
