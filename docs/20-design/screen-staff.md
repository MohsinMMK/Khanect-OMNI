# Staff Mobile Screen Specs

> **Live map:** `graphify query "mobile staff app tasks scan patient vitals"` · `graphify explain "AppShell"`
> Route→file mapping drifts with refactors. Use graphify for navigation; this doc is the UX contract.

See also: [`../graphify-navigation.md`](../graphify-navigation.md)

## Staff Alerts Screen

### Purpose

Critical notifications for clinical staff. Shows alerts by severity with quick actions.

### Composition

- Header with title "Alerts" and `ScanHeaderIcon`
- Subtitle "Critical notifications"
- Alert list (FlatList)

## Staff Claims Upload Screen

### Purpose

Placeholder claims document upload screen for MOB-06 / BILL-02. Demonstrates `expo-document-picker` integration for staff claim documents.

### Composition

- Header with title "Upload Claim Document" and subtitle "Select a document to attach" via `StaffScreenShell`
- "Pick Document" button (blue, with loading state)
- Error banner (conditional, red)
- Document preview card (conditional):
  - File name
  - MIME type and size
  - Remove button
- Helper info box (blue, when idle)

## Staff Tab Bar

### Purpose

Primary navigation for the staff mobile app using the native tab bar (SDK 55+). Provides hardware-accelerated, platform-native tab switching with SF Symbols on iOS and Material Symbols on Android.

## Staff Rounds Screen

### Purpose

Ward overview for clinical staff. Shows bed capacity statistics and list of wards for navigation.

### Composition

- Header with title "Rounds" and subtitle "Ward overview"
- Stats row (3-column):
  - Total Beds (blue)
  - Available (green)
  - Occupied (orange)
- "Wards" section header
- Ward list (FlatList)

## Staff Login Screen

### Purpose

Authentication screen for clinical staff. Separate from patient login (different credentials, different app).

### Composition

- Title "Staff Sign In"
- Subtitle "Use your staff credentials"
- Email input
- Password input
- Sign In button
- Error handling via Alert

## Staff Patient Detail Screen

### Purpose

Comprehensive patient chart for clinical staff. Shows demographics, vitals, appointments, tasks, diagnoses, medications, and clinical notes via horizontal tab navigation.

### Composition

- Back button
- Patient Header Card:
  - Avatar (initials)
  - Full name
  - Patient ID (truncated)
  - Badges: blood type, age, current bed
- Allergies warning (conditional, yellow)
- Horizontal tab scroll (7 tabs): overview, vitals, notes, diagnoses, mar, appointments, tasks
- Tab content area

## Staff Clinical Note Screen

### Purpose

Clinical note entry/editing form for a specific patient. Supports writing new SOAP notes or editing existing ones. Accessible from the Patient chart Notes tab.

### Composition

- Back button ("â† Back")
- Title "Clinical Note"
- `NoteForm` component (main content)

## Staff Record Vitals Screen

### Purpose

Vitals data entry form for a specific patient. Accessible from the Patient chart Vitals tab.

### Composition

- Back button ("â† Back")
- Title "Record Vitals"
- Patient initials avatar (top-right, if name available)
- `VitalsForm` component (main content)

## Staff Profile Screen

### Purpose

Staff profile and account screen. Displays authenticated user information and provides sign-out action.

### Composition

- Header with staff name and role via `StaffScreenShell`
- `ScanHeaderIcon` in top-right corner
- Info card (`SurfaceCard`) with three rows:
  - Email
  - Department
  - Hospital
- Sign Out button (red bordered, full width)

## Staff Scan Screen

### Purpose

Barcode/QR scanner for patient wristbands. Allows quick patient lookup and chart access.

### Composition

States:
1. **Permission Request** - Camera permission not granted
2. **Scanner** - Active camera view with overlay
3. **Success** - Patient found, show summary
4. **Error** - Scan failed or patient not found

## Staff Schedule Screen

### Purpose

Daily schedule/timeline for clinical staff. Shows today's appointments and tasks in chronological order.

### Composition

- Header with title "Schedule" and `ScanHeaderIcon`
- Subtitle "Today's timeline"
- Error banner (conditional)
- Loading state
- Empty state
- Timeline grouped by time

## Staff Tasks Screen

### Purpose

Task management for clinical staff. Shows assigned tasks with priority filtering and status actions.

### Composition

- Header with title "Tasks" and subtitle "Your assigned tasks"
- Filter pills (All Active, Pending, In Progress)
- Task list (FlatList)
- `ScanFAB` floating action button
