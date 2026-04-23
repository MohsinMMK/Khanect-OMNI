# Staff Patient Detail Screen

- Route: `/patient/[id]`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/patient/[id].tsx`
- Layout file: `apps/mobile-staff/src/app/_layout.tsx` (root layout)
- Navigation type: `stack` (dynamic route)
- Owning feature: clinical

## Purpose

Comprehensive patient chart for clinical staff. Shows demographics, vitals, appointments, tasks, diagnoses, medications, and clinical notes via horizontal tab navigation.

## Composition

- Back button
- Patient Header Card:
  - Avatar (initials)
  - Full name
  - Patient ID (truncated)
  - Badges: blood type, age, current bed
- Allergies warning (conditional, yellow)
- Horizontal tab scroll (7 tabs): overview, vitals, notes, diagnoses, mar, appointments, tasks
- Tab content area

## Overview Tab

- Contact Information section
- Emergency Contact section (if available)

## Vitals Tab

- Header with "Vitals" title and "+ Record" button
- Vitals list with:
  - Timestamp
  - Temperature, BP, Pulse, SpO₂, RR badges
  - Notes (if any)
- Empty state: "No vitals recorded yet. Tap + to add the first reading."
- "+ Record" button → `/patient/{id}/vitals`

## Notes Tab

- Header with "Clinical Notes" title and "+ Write" button
- Notes list with:
  - Title
  - Note type badge (SOAP, etc.)
  - Author and timestamp
  - Body (3 lines max)
- Empty state: "No clinical notes yet. Tap + to write a SOAP note."
- "+ Write" button → `/patient/{id}/note`

## Diagnoses Tab

- Header "Diagnoses"
- `DiagnosisList` component (patientId)

## MAR (Medications) Tab

- Header "Medications"
- `MedicationList` component (patientId)

## Appointments Tab

- List of appointments with:
  - Reason/title
  - Status badge
  - Date/time
  - Notes (if any)

## Tasks Tab

- List of related tasks with:
  - Title
  - Priority badge
  - Status badge
  - Due date

## Key Dependencies

- `expo-router` - Navigation (`useRouter`, `useLocalSearchParams`)
- `react-native` - ScrollView, RefreshControl, ActivityIndicator
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/data-layer` - `usePatientRecordQuery`, `PatientRecordDetail`
- `../../lib/data-layer/runtime` - `createMobileStaffRuntime`
- `../../components/diagnoses/DiagnosisList` - Diagnoses display
- `../../components/mar/MedicationList` - Medication display
- `@khanect/shared/mobile-ui` - `EmptyState`

## Navigation Notes

- Stack screen (no tab bar)
- Accessed from:
  - Scan screen (after successful scan)
  - Alerts screen (on patient alert tap)
- Back button returns to previous screen
- Pushes to `/patient/{id}/vitals` and `/patient/{id}/note` for data entry

## Platform Considerations

- Uses ScrollView with RefreshControl
- SafeAreaView for notch handling
- ActivityIndicator for loading state
- Horizontal tab bar scrolls with `showsHorizontalScrollIndicator={false}`

## Implementation Notes

- Patient ID from URL params (`useLocalSearchParams`)
- Age calculated from `date_of_birth`
- Tabs implemented as custom button row + conditional rendering
- Status/priority colors match other screens
- Shows error state if patient not found
- Wrapped in `Suspense` with loading fallback

## Data Structure

```ts
PatientRecordDetail {
  patient: {
    id: string
    first_name: string
    last_name: string
    date_of_birth?: string | null
    blood_group?: string | null
    allergies?: string | null
    phone?: string | null
    email?: string | null
    address?: string | null
    emergency_contact_name?: string | null
    emergency_contact_phone?: string | null
    currentBed?: { bed_number: string }
  }
  appointments: Appointment[]
  tasks: Task[]
  vitals: Vital[]
  clinicalNotes: ClinicalNote[]
}
```

## Related Docs

- [`./scan.md`](./scan.md) - Scanner (access point)
- [`./alerts.md`](./alerts.md) - Alerts (access point)
- [`./patient-vitals.md`](./patient-vitals.md) - Record vitals form
- [`./patient-note.md`](./patient-note.md) - Clinical note form
- [`../patient/records.md`](../patient/records.md) - Patient view of records
