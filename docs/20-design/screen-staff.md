# Staff Mobile Screen Specs

> App: mobile-staff | Shell: staff-screen-shell | Navigation: Tab bar 5 tabs + Stack


---

## Source: alerts.md

# Staff Alerts Screen

- Route: `/(tabs)/alerts`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/(tabs)/alerts.tsx`
- Layout file: `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
- Owning feature: notifications

## Purpose

Critical notifications for clinical staff. Shows alerts by severity with quick actions.

## Composition

- Header with title "Alerts" and `ScanHeaderIcon`
- Subtitle "Critical notifications"
- Alert list (FlatList)

## Alert Card

- Severity badges (dual):
  - Severity: urgent/red, high/orange, medium/yellow, low/gray
  - Type badge
- Title (bold, larger)
- Description (2 lines max)

## Key Dependencies

- `expo-router` - Navigation (`useRouter`)
- `react-native` - FlatList, RefreshControl
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/data-layer` - `useAlertsListQuery`, `MobileAlert`
- `../../lib/data-layer/runtime` - `createMobileStaffRuntime`
- `../../components/ScanHeaderIcon` - header scan action

## Severity Colors

| Severity | Background | Text | Border |
|----------|------------|------|--------|
| urgent | red-100 | red-700 | red-200 |
| high | orange-100 | orange-700 | orange-200 |
| medium | yellow-100 | yellow-700 | yellow-200 |
| low | gray-100 | gray-700 | gray-200 |

## Navigation Notes

- Tab screen (part of main navigation)
- Alert tap navigates based on `entityType`:
  - `entityType === 'patient'` â†’ `/patient/{entityId}`
  - Others: no action (currently)
- Scan access via `ScanHeaderIcon` in header

## Platform Considerations

- Uses FlatList for performance
- Pull-to-refresh via RefreshControl
- SafeAreaView for notch handling

## Implementation Notes

- Alerts sorted by severity (server-side)
- Shows empty state "No alerts"
- Dual badge layout for severity + type
- Cards have colored border matching severity
- Wrapped in `Suspense` with loading fallback

## Related Docs

- [`./patient-detail.md`](./patient-detail.md) - Patient chart (destination)
- [`../patient/messages.md`](../patient/messages.md) - Patient notifications


---

## Source: claims-upload.md

# Staff Claims Upload Screen

- Route: `/claims/upload`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/claims/upload.tsx`
- Layout file: `apps/mobile-staff/src/app/_layout.tsx` (root layout)
- Navigation type: `stack`
- Owning feature: billing

## Purpose

Placeholder claims document upload screen for MOB-06 / BILL-02. Demonstrates `expo-document-picker` integration for staff claim documents.

## Composition

- Header with title "Upload Claim Document" and subtitle "Select a document to attach" via `StaffScreenShell`
- "Pick Document" button (blue, with loading state)
- Error banner (conditional, red)
- Document preview card (conditional):
  - File name
  - MIME type and size
  - Remove button
- Helper info box (blue, when idle)

## Key Dependencies

- `react-native` - View, Text, TouchableOpacity, ActivityIndicator
- `react-native-safe-area-context` - SafeAreaView
- `../../components/staff-screen-shell` - `StaffScreenShell`
- `../../hooks/useDocumentPicker` - document selection hook

## Document Picker States

| State | UI |
|-------|-----|
| Idle | Blue "Pick Document" button + helper info box |
| Picking | Button disabled, `ActivityIndicator` shown |
| Selected | Document card with name, type, size, and Remove button |
| Error | Red error banner below button |

## Navigation Notes

- Stack screen (no tab bar)
- Currently manual navigation / future integration point
- No back button implemented (rely on system back / gesture)

## Platform Considerations

- SafeAreaView for notch handling
- `expo-document-picker` for native file selection
- File size displayed in KB

## Implementation Notes

- Uses custom `useDocumentPicker` hook for document selection
- Hook returns: `document`, `isPicking`, `error`, `pickDocument`, `reset`
- Document size formatted as `(size / 1024).toFixed(1) KB`
- MIME type may be undefined (shown as "Unknown type")

## Related Docs

- [`./home.md`](./home.md) - Main workflow entry


---

## Source: components/tab-bar.md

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


---

## Source: home.md

# Staff Rounds Screen

- Route: `/(tabs)/index` (labeled "Rounds")
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/(tabs)/index.tsx`
- Layout file: `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
- Owning feature: facilities

## Purpose

Ward overview for clinical staff. Shows bed capacity statistics and list of wards for navigation.

## Composition

- Header with title "Rounds" and subtitle "Ward overview"
- Stats row (3-column):
  - Total Beds (blue)
  - Available (green)
  - Occupied (orange)
- "Wards" section header
- Ward list (FlatList)

## Ward Card

- Ward name (bold)
- Available beds badge (green)
- Occupied count + Total beds

## Key Dependencies

- `expo-router` - Navigation (`useRouter`)
- `react-native` - FlatList, RefreshControl
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/data-layer` - `useWardsListQuery`, `WardSummary`
- `../../lib/data-layer/runtime` - `createMobileStaffRuntime`
- `../../components/ScanFAB` - floating scan action button

## Navigation Notes

- Default tab screen (index)
- Ward tap â†’ `/patients?ward_id={id}`
- Stats calculated from ward data
- Scan access via `ScanFAB` floating button

## Platform Considerations

- Uses FlatList for ward list
- Pull-to-refresh via RefreshControl
- SafeAreaView for notch handling

## Implementation Notes

- Stats aggregated from all wards:
  - `totalBeds`: sum of all bed counts
  - `occupiedBeds`: sum of occupied beds
  - `availableBeds`: sum of available beds
- Ward cards show available count as green badge
- Empty state shows "No wards found"
- Wrapped in `Suspense` with loading fallback

## Related Docs

- [`./scan.md`](./scan.md) - Patient scanning (via ScanFAB)
- [`./patient-detail.md`](./patient-detail.md) - Patient chart view


---

## Source: login.md

# Staff Login Screen

- Route: `/login`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/login.tsx`
- Layout file: `apps/mobile-staff/src/app/_layout.tsx` (root layout)
- Navigation type: `stack` (auth)
- Owning feature: auth

## Purpose

Authentication screen for clinical staff. Separate from patient login (different credentials, different app).

## Composition

- Title "Staff Sign In"
- Subtitle "Use your staff credentials"
- Email input
- Password input
- Sign In button
- Error handling via Alert

## Key Dependencies

- `expo-router` - Navigation (`useRouter`)
- `react-native` - Alert, Text, TextInput, TouchableOpacity, View
- `../stores/authStore` - `useAuthStore`, `signIn`

## Validation

- Email and password required
- Shows Alert if fields empty

## Navigation Notes

- Auth gate screen
- Success â†’ `router.replace('/')` (Rounds)
- No Sign Up link (staff accounts created by admin)

## Platform Considerations

- Uses native Alert for errors
- Centered card layout
- No SafeAreaView (full-screen centered)

## Implementation Notes

- Uses `authStore.signIn()` method
- Different auth store from patient app
- Staff roles: nurse, provider, admin (enforced server-side)
- Loading state disables button and shows "Signing in..."

## Security Notes

- Staff accounts must be pre-created
- No self-registration
- Tenant isolation enforced

## Related Docs

- [`./home.md`](./home.md) - Rounds (destination after login)
- [`../patient/login.md`](../patient/login.md) - Patient login (separate app)


---

## Source: patient-detail.md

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
  - Temperature, BP, Pulse, SpOâ‚‚, RR badges
  - Notes (if any)
- Empty state: "No vitals recorded yet. Tap + to add the first reading."
- "+ Record" button â†’ `/patient/{id}/vitals`

## Notes Tab

- Header with "Clinical Notes" title and "+ Write" button
- Notes list with:
  - Title
  - Note type badge (SOAP, etc.)
  - Author and timestamp
  - Body (3 lines max)
- Empty state: "No clinical notes yet. Tap + to write a SOAP note."
- "+ Write" button â†’ `/patient/{id}/note`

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


---

## Source: patient-note.md

# Staff Clinical Note Screen

- Route: `/patient/[id]/note`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/patient/[id]_note.tsx`
- Layout file: `apps/mobile-staff/src/app/_layout.tsx` (root layout)
- Navigation type: `stack` (dynamic route)
- Owning feature: clinical

## Purpose

Clinical note entry/editing form for a specific patient. Supports writing new SOAP notes or editing existing ones. Accessible from the Patient chart Notes tab.

## Composition

- Back button ("â† Back")
- Title "Clinical Note"
- `NoteForm` component (main content)

## Key Dependencies

- `expo-router` - Navigation (`useRouter`, `useLocalSearchParams`)
- `react-native` - View, Text, TouchableOpacity, ActivityIndicator
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/data-layer` - `usePatientRecordQuery`
- `../../lib/data-layer/runtime` - `createMobileStaffRuntime`
- `../../components/notes/NoteForm` - note input form

## Navigation Notes

- Stack screen (no tab bar)
- Accessed from Patient chart â†’ Notes tab â†’ "+ Write" button
- Back navigation via back button or `router.back()`
- Form `onSaved` and `onCancel` both call `router.back()`
- Optional `noteId` query param for editing existing notes

## Platform Considerations

- SafeAreaView for notch handling
- `Suspense` boundary with `ActivityIndicator` fallback
- Patient data and existing note fetched via `usePatientRecordQuery` inside `NoteScreenContent`

## Implementation Notes

- Requires `id` param from URL; shows error state if missing
- Optional `noteId` param triggers edit mode (looks up note from `record.clinicalNotes`)
- `NoteForm` handles all input validation and API submission
- Wrapped in `Suspense` with loading fallback

## Related Docs

- [`./patient-detail.md`](./patient-detail.md) - Patient chart (access point)


---

## Source: patient-vitals.md

# Staff Record Vitals Screen

- Route: `/patient/[id]/vitals`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/patient/[id]_vitals.tsx`
- Layout file: `apps/mobile-staff/src/app/_layout.tsx` (root layout)
- Navigation type: `stack` (dynamic route)
- Owning feature: clinical

## Purpose

Vitals data entry form for a specific patient. Accessible from the Patient chart Vitals tab.

## Composition

- Back button ("â† Back")
- Title "Record Vitals"
- Patient initials avatar (top-right, if name available)
- `VitalsForm` component (main content)

## Key Dependencies

- `expo-router` - Navigation (`useRouter`, `useLocalSearchParams`)
- `react-native` - View, Text, TouchableOpacity, ActivityIndicator
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/data-layer` - `usePatientRecordQuery`
- `../../lib/data-layer/runtime` - `createMobileStaffRuntime`
- `../../components/vitals/VitalsForm` - vitals input form

## Navigation Notes

- Stack screen (no tab bar)
- Accessed from Patient chart â†’ Vitals tab â†’ "+ Record" button
- Back navigation via back button or `router.back()`
- Form `onSaved` and `onCancel` both call `router.back()`

## Platform Considerations

- SafeAreaView for notch handling
- `Suspense` boundary with `ActivityIndicator` fallback
- Patient data fetched via `usePatientRecordQuery` inside `VitalsScreenContent`

## Implementation Notes

- Requires `id` param from URL; shows error state if missing
- `VitalsForm` handles all input validation and API submission
- Patient avatar shows first initials of `first_name` + `last_name`
- Wrapped in `Suspense` with loading fallback

## Related Docs

- [`./patient-detail.md`](./patient-detail.md) - Patient chart (access point)


---

## Source: profile.md

# Staff Profile Screen

- Route: `/(tabs)/profile`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/(tabs)/profile.tsx`
- Layout file: `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
- Owning feature: auth

## Purpose

Staff profile and account screen. Displays authenticated user information and provides sign-out action.

## Composition

- Header with staff name and role via `StaffScreenShell`
- `ScanHeaderIcon` in top-right corner
- Info card (`SurfaceCard`) with three rows:
  - Email
  - Department
  - Hospital
- Sign Out button (red bordered, full width)

## Profile Info Card

- Email: from `user?.email`
- Department: from `user_metadata.department`
- Hospital: from `user_metadata.hospital_name`
- Fallbacks: "Not available" / "Not assigned"

## Key Dependencies

- `expo-router` - Navigation (`useRouter`)
- `react-native` - View, Text, TouchableOpacity, ScrollView
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/shared` - `SurfaceCard`
- `../../stores/authStore` - `useAuthStore`, `signOut`
- `../../components/ScanHeaderIcon` - header scan action
- `../../components/staff-screen-shell` - `StaffScreenShell`

## Navigation Notes

- Tab screen (5th tab, part of main navigation)
- Sign Out â†’ `router.replace('/login')` after `signOut()`
- Scan access via `ScanHeaderIcon` in header

## Platform Considerations

- Uses ScrollView for content
- SafeAreaView for notch handling
- Sign Out uses red border styling for destructive action

## Implementation Notes

- Reads `user_metadata` from auth store for name, role, department, hospital_name
- Wraps content in `StaffScreenShell` for consistent header styling
- Uses `SurfaceCard` with `persona="staff"` for info display
- `signOut` is async and triggers navigation after completion

## Security Notes

- No sensitive data editing (read-only profile)
- Sign out clears auth state and redirects to login
- Staff accounts pre-created (no self-registration)

## Related Docs

- [`./login.md`](./login.md) - Login destination after sign out
- [`./components/tab-bar.md`](./components/tab-bar.md) - Tab bar configuration


---

## Source: README.md

# Staff Mobile Screens

Verified against `apps/mobile-staff/src/app/` and the shared staff shell files.

## Persona Scope

- app: mobile-staff
- default layout: `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- shell pattern: `SafeAreaView` + scrollable content
- tab bar config: `NativeTabs` from `expo-router/unstable-native-tabs` with SF Symbols (iOS) and Material Symbols (Android)
- target users: Nurses, providers, ward staff
- icon library: `phosphor-react-native` (used in `ScanHeaderIcon`, `ScanFAB`)

## Route Inventory

### Tab Screens (Primary Navigation)

| Route | Wrapper file | Primary screen entry | Owning feature | Tab Label | Doc status |
| --- | --- | --- | --- | --- | --- |
| `/(tabs)/index` | `src/app/(tabs)/index.tsx` | inline `RoundsScreen` | facilities | Rounds | documented |
| `/(tabs)/tasks` | `src/app/(tabs)/tasks.tsx` | inline `TasksScreen` | tasks | Tasks | documented |
| `/(tabs)/schedule` | `src/app/(tabs)/schedule.tsx` | inline `ScheduleScreen` | schedule | Schedule | documented |
| `/(tabs)/alerts` | `src/app/(tabs)/alerts.tsx` | inline `AlertsScreen` | notifications | Alerts | documented |
| `/(tabs)/profile` | `src/app/(tabs)/profile.tsx` | inline `ProfileScreen` | auth | Profile | documented |

### Stack Screens (Secondary Navigation)

| Route | Wrapper file | Primary screen entry | Owning feature | Navigation | Doc status |
| --- | --- | --- | --- | --- | --- |
| `/scan` | `src/app/scan.tsx` | inline `ScanScreen` | facilities | FAB on Rounds/Tasks, header icon elsewhere | documented |
| `/patient/[id]` | `src/app/patient/[id].tsx` | inline `PatientChartScreen` | clinical | push from Scan or Alerts | documented |
| `/patient/[id]/vitals` | `src/app/patient/[id]_vitals.tsx` | inline `RecordVitalsScreen` | clinical | push from Patient chart Vitals tab | documented |
| `/patient/[id]/note` | `src/app/patient/[id]_note.tsx` | inline `ClinicalNoteScreen` | clinical | push from Patient chart Notes tab | documented |
| `/claims/upload` | `src/app/claims/upload.tsx` | inline `ClaimsUploadScreen` | billing | manual nav / future integration | documented |
| `/login` | `src/app/login.tsx` | inline `StaffLoginScreen` | auth | auth gate | documented |

## Navigation Notes

- Tab bar has 5 items: **Rounds, Tasks, Schedule, Alerts, Profile**
- Tab bar uses native icons: SF Symbols on iOS, Material Symbols on Android (via `NativeTabs.Trigger.Icon`)
- **Scan is not a tab** â€” it lives at `/scan` (non-tab route) and is accessible via `ScanFAB` on Rounds/Tasks or `ScanHeaderIcon` in headers
- Scan screen uses camera for barcode/QR scanning
- Patient detail is dynamic route with `[id]` parameter
- Login is separate from patient app login

## Platform Considerations

- All screens use `SafeAreaView` for notch/dynamic island handling
- Scan screen requires camera permissions
- Uses `expo-camera` for barcode scanning
- Supports QR, EAN13, EAN8, Code128, Code39

## Screen Docs

### Tab Screens
- [`home.md`](./home.md) (Rounds)
- [`tasks.md`](./tasks.md)
- [`schedule.md`](./schedule.md)
- [`alerts.md`](./alerts.md)
- [`profile.md`](./profile.md)

### Stack Screens
- [`scan.md`](./scan.md)
- [`patient-detail.md`](./patient-detail.md)
- [`patient-vitals.md`](./patient-vitals.md)
- [`patient-note.md`](./patient-note.md)
- [`claims-upload.md`](./claims-upload.md)
- [`login.md`](./login.md)

## Component Docs
- [`components/tab-bar.md`](./components/tab-bar.md)


---

## Source: scan.md

# Staff Scan Screen

- Route: `/scan`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/scan.tsx`
- Layout file: `apps/mobile-staff/src/app/_layout.tsx` (root layout)
- Navigation type: `stack`
- Owning feature: facilities

## Purpose

Barcode/QR scanner for patient wristbands. Allows quick patient lookup and chart access.

## Composition

States:
1. **Permission Request** - Camera permission not granted
2. **Scanner** - Active camera view with overlay
3. **Success** - Patient found, show summary
4. **Error** - Scan failed or patient not found

## Scanner View

- Full-screen camera (black background)
- White rounded-rectangle overlay (256x256px)
- Instruction text: "Point camera at wristband"

## Success View

- Patient name + initials avatar
- Date of birth
- Blood type (if available)
- Allergies warning (if available)
- Current bed location (if available)
- Actions: "View Full Chart", "Scan Again"

## Key Dependencies

- `expo-router` - Navigation (`useRouter`)
- `expo-camera` - `CameraView`, `useCameraPermissions`
- `react-native-safe-area-context` - SafeAreaView
- `../lib/api` - `scanBarcode`, `ScanResult`

## Supported Barcode Types

- QR
- EAN13
- EAN8
- Code128
- Code39

## Navigation Notes

- **Not a tab screen** â€” accessible via:
  - `ScanFAB` floating button on Rounds and Tasks screens
  - `ScanHeaderIcon` in header on Alerts, Schedule, and Profile screens
- "View Full Chart" â†’ `/patient/{id}`
- Back navigation returns to previous screen

## Platform Considerations

- Requires camera permission
- Permission denial shows graceful fallback
- Camera view uses `flex: 1` for full screen
- SafeAreaView for notch handling

## Implementation Notes

- Barcode scanned via `onBarcodeScanned` callback
- API `scanBarcode` returns patient data
- One scan per session (resets with "Scan Again")
- Shows loading state during API call

## Security Notes

- Only shows limited info before chart access
- Allergies prominently displayed
- Requires explicit tap to view full chart

## Related Docs

- [`./patient-detail.md`](./patient-detail.md) - Full patient chart
- [`./home.md`](./home.md) - Ward rounds (alternative access)
- [`./components/tab-bar.md`](./components/tab-bar.md) - Scan is no longer a tab


---

## Source: schedule.md

# Staff Schedule Screen

- Route: `/(tabs)/schedule`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/(tabs)/schedule.tsx`
- Layout file: `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
- Owning feature: schedule

## Purpose

Daily schedule/timeline for clinical staff. Shows today's appointments and tasks in chronological order.

## Composition

- Header with title "Schedule" and `ScanHeaderIcon`
- Subtitle "Today's timeline"
- Error banner (conditional)
- Loading state
- Empty state
- Timeline grouped by time

## Event Card

- Title (bold)
- Status (uppercase, colored)
- Time range
- Notes (optional)

## Key Dependencies

- `expo-router` - Navigation
- `react-native` - ScrollView, RefreshControl
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/data-layer` - `useScheduleWindowQuery`, `ScheduleEvent`
- `../../lib/data-layer/runtime` - `createMobileStaffRuntime`
- `../../components/ScanHeaderIcon` - header scan action

## Status Colors

| Status | Text Color |
|--------|------------|
| completed | green-700 |
| in_progress, confirmed | blue-700 |
| cancelled, no_show | red-700 |
| default | yellow-700 |

## Navigation Notes

- Tab screen (part of main navigation)
- Events currently display-only (no tap action)
- Scan access via `ScanHeaderIcon` in header

## Platform Considerations

- Uses ScrollView (typically < 50 items per day)
- Pull-to-refresh via RefreshControl
- SafeAreaView for notch handling

## Implementation Notes

- Fetches today's events only (00:00:00 to 23:59:59)
- Includes tasks via `include_tasks: true`
- Sorted chronologically by start time
- Grouped by formatted time label (e.g., "9:00 AM")
- Time formatting: `toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })`

## Related Docs

- [`./tasks.md`](./tasks.md) - Task management
- [`../patient/appointments.md`](../patient/appointments.md) - Patient appointments view


---

## Source: tasks.md

# Staff Tasks Screen

- Route: `/(tabs)/tasks`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/(tabs)/tasks.tsx`
- Layout file: `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
- Owning feature: tasks

## Purpose

Task management for clinical staff. Shows assigned tasks with priority filtering and status actions.

## Composition

- Header with title "Tasks" and subtitle "Your assigned tasks"
- Filter pills (All Active, Pending, In Progress)
- Task list (FlatList)
- `ScanFAB` floating action button

## Task Card

- Title (bold, 1 line max)
- Priority badge (colored: urgent/red, high/orange, medium/yellow, low/gray)
- Description (2 lines max, optional)
- Due time (relative: "5m", "2h", or date)
- Status action buttons (Start/Complete)

## Key Dependencies

- `expo-router` - Navigation
- `react-native` - FlatList, RefreshControl
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/data-layer` - `useTasksListQuery`, `Task`
- `../../lib/api` - `updateTaskStatus`
- `../../lib/data-layer/runtime` - `createMobileStaffRuntime`
- `../../components/ScanFAB` - floating scan action button

## Priority Colors

| Priority | Background | Text |
|----------|------------|------|
| urgent | red-100 | red-700 |
| high | orange-100 | orange-700 |
| medium | yellow-100 | yellow-700 |
| low | gray-100 | gray-700 |

## Status Flow

```
pending â†’ in_progress â†’ completed
   â†“
cancelled (not implemented)
```

## Navigation Notes

- Tab screen (part of main navigation)
- No detail screen (actions inline)
- Scan access via `ScanFAB` floating button

## Platform Considerations

- Uses FlatList for performance
- Pull-to-refresh via RefreshControl
- SafeAreaView for notch handling

## Implementation Notes

- Filters: 'all', 'pending', 'in_progress'
- API fetches with status param
- Due time formatted relatively:
  - `< 0`: "Xm ago"
  - `< 60m`: "Xm"
  - `< 24h`: "Xh"
  - `>= 24h`: date string
- Status update triggers refresh via `updateTaskStatus` then `refetch`
- Wrapped in `Suspense` with loading fallback

## Related Docs

- [`./schedule.md`](./schedule.md) - Schedule with task events
- [`./patient-detail.md`](./patient-detail.md) - Patient-specific tasks
