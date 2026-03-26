# Staff Patient Detail Screen

- Route: `/patient/[id]`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/patient/[id].tsx`
- Layout file: `apps/mobile-staff/src/app/_layout.tsx` (root layout)
- Navigation type: `stack` (dynamic route)
- Owning feature: clinical

## Purpose

Comprehensive patient chart for clinical staff. Shows demographics, vitals, appointments, and tasks.

## Composition

- Back button
- Patient Header Card:
  - Avatar (initials)
  - Full name
  - Patient ID (truncated)
  - Badges: blood type, age, current bed
- Allergies warning (conditional, yellow)
- Tab navigation (overview, appointments, tasks)
- Tab content area

## Overview Tab

- Contact Information section
- Emergency Contact section (if available)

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
- `../../lib/api` - `fetchPatient`, `PatientDetail`

## Navigation Notes

- Stack screen (no tab bar)
- Accessed from:
  - Scan screen (after successful scan)
  - Alerts screen (on patient alert tap)
- Back button returns to previous screen

## Platform Considerations

- Uses ScrollView with RefreshControl
- SafeAreaView for notch handling
- ActivityIndicator for loading state

## Implementation Notes

- Patient ID from URL params (`useLocalSearchParams`)
- Age calculated from date_ofbirth
- Tabs implemented as custom button row + conditional rendering
- Status/priority colors match other screens
- Shows error state if patient not found

## Data Structure

```ts
PatientDetail {
  id: string
  first_name: string
  last_name: string
  date_of_birth?: string
  blood_group?: string
  allergies?: string
  phone?: string
  email?: string
  address?: string
  emergency_contact_name?: string
  emergency_contact_phone?: string
  currentBed?: { bed_number: string }
  appointments: Appointment[]
  tasks: Task[]
}
```

## Related Docs

- [`./scan.md`](./scan.md) - Scanner (access point)
- [`./alerts.md`](./alerts.md) - Alerts (access point)
- [`../patient/records.md`](../patient/records.md) - Patient view of records
