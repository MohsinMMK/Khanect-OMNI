# Provider Screen Specs

> **Live map:** `graphify query "provider persona routes dashboard patients schedule"` · `graphify explain "AppShell"`
> Route→file mapping drifts with refactors. Use graphify for navigation; this doc is the UX contract.

See also: [`../graphify-navigation.md`](../graphify-navigation.md)

## Provider Dashboard

### Purpose

Provider landing surface for daily clinical work, pending tasks, and smart alerts.

### Implementation

The dashboard is a single large inline lazy route (~545 lines). All sub-UI is defined as inline functions within the route file â€” there are no standalone page-content or panel components.

### Data Queries

- `useTenantSessionQuery` â€” provider greeting and identity display
- `scheduleWindowQueryOptions` â€” today's schedule window
- `tasksListQueryOptions` â€” assigned tasks (limit 12)
- `alertsListQueryOptions` â€” smart alerts (limit 8)

### Inline Sub-Components

| Function | Purpose |
| --- | --- |
| `ProviderDashboardPage` | Root page component; composes the full layout |
| `WorklistItem` | Renders a single schedule event in the clinical worklist |
| `TaskStreamItem` | Renders a single task in the task stream |
| `SmartAlertItem` | Renders a single alert with severity styling |
| `MetricPill` | Small metric card (label + value) used in shift progress |
| `QuickActions` | Bottom grid of navigation links (Patients, Schedule, Settings) |

### Layout Structure

1. **Hero section** â€” greeting badge, provider name + tenant name, date/shift widget
2. **Shift summary cards** â€” Appointments, Open tasks, Smart alerts (3-column grid)
3. **Main content grid** (2-column on `xl`):
   - **Left:** Clinical worklist card with `WorklistItem` list (scrollable, max 10 items)
   - **Right:**
     - Shift progress card (task completion % + metric pills)
     - Tabs (`tasks` / `alerts`) containing Task stream and Smart alerts cards
4. **QuickActions** â€” 3-column link grid at the bottom

### Key Behaviors

- `getTodayWindow()` computes 00:00â€“23:59 for the current day
- `getGreeting()` returns morning/afternoon/evening based on local time
- Tasks are filtered into "open" (not completed/cancelled) for metrics
- Alerts are filtered into "urgent" (urgent or high severity) for metrics
- Schedule warning banner renders conditionally when `scheduleResult.warning` is present
- All item lists use `animate-in` with staggered `animationDelay` based on index

## Provider Patients

### Purpose

Provider view of the patient directory and individual patient workspace.

### Implementation

### `/provider/patients` â€” Patient Directory

Inline route component `ProviderPatientsPage` (~85 lines):

- Uses `patientsListQueryOptions` (sort by name, limit 100)
- Local state: `searchQuery` for client-side filtering
- Filter fields: `first_name`, `last_name`, `email`, `phone`, `abha_id`
- Renders `PatientsTable` from `apps/web-vite/app/components/tables/patients-table`
- `onNavigate` handler pushes to `/provider/patients/$id`
- UI includes search input, patient count, and a "Provider View" read-only badge

### `/provider/patients/$id` â€” Patient Detail

Inline route component `ProviderPatientDetailPage` (~32 lines):

- Reads `id` from `Route.useParams()`
- Reads `session.userId` from `Route.useRouteContext()`
- Data queries:
  - `patientRecordQueryOptions`
  - `patientMedicationsListQueryOptions`
  - `patientBillingSummaryQueryOptions` (server function)
- Delegates rendering to `PatientWorkspace` from `apps/web-vite/app/components/patient/workspace/PatientWorkspace.tsx`
- Passes `record`, `medications`, `billingSummary`, `runtime`, and `currentUserId`

## Provider Schedule

### Purpose

Provider route for the shared schedule experience.

### Implementation

The route is a thin wrapper (~12 lines):

```tsx
function ProviderSchedulePage() {
  return <SchedulePageContent surface="provider" defaultView="week" />;
}
```

- `pendingComponent` is `ContentSkeleton`
- The actual schedule UI lives in the shared `SchedulePageContent` component
- **Note:** the import path is `components/schedule/SchedulePageContent.tsx` â€” not `components/schedule/pages/SchedulePageContent.tsx`

## Provider Settings

### Purpose

Provider route for profile preferences, notifications, and availability settings.

### Implementation

The settings page is an inline lazy route (~102 lines). All UI is defined directly in the route file â€” there is no standalone page-content component.

### Data

- Reads `session.profile` from `Route.useLoaderData()` for `fullName` and `email`

### Sections

1. **Profile Information** â€” read-only-ish form with Full Name and Email fields
2. **Notifications** â€” checkboxes for:
   - Email notifications for new appointments
   - SMS alerts for urgent patient updates
   - Daily schedule summary
3. **Availability** â€” time inputs for Working Hours Start (08:00) and End (16:00)
4. **Save Changes** â€” demo-only button that alerts "Settings saved! (Demo only)"

### Key Behaviors

- Email field is `disabled` (read-only)
- Form uses `Field` + `FieldGroup` + `FieldLabel` from `components/forms/field`
- `pendingComponent` is `ContentSkeleton`
