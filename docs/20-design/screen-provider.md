# Provider Screen Specs

> Route group: _authenticated/_provider | Shell: ProviderSidebar | Config: providerSidebarConfig | Sidebar: [`../left-sidebar.md`](../left-sidebar.md)


---

## Source: dashboard.md

# Provider Dashboard

- Route: `/provider`
- Route group: `_authenticated._provider`
- Layout file: `apps/web-vite/app/routes/_authenticated._provider.tsx`
- Route file: `apps/web-vite/app/routes/_authenticated._provider.provider.lazy.tsx`
- Layout shell: `AppShell persona="provider"`

## Purpose

Provider landing surface for daily clinical work, pending tasks, and smart alerts.

## Implementation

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

## Related Docs

- [`../../reference-map/layout-and-shell.md`](../../reference-map/layout-and-shell.md)
- [`./patients.md`](./patients.md)


---

## Source: patients.md

# Provider Patients

- Routes:
  - `/provider/patients`
  - `/provider/patients/$id`
- Route group: `_authenticated._provider`
- Layout file: `apps/web-vite/app/routes/_authenticated._provider.tsx`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._provider.provider_.patients.lazy.tsx`
  - `apps/web-vite/app/routes/_authenticated._provider.provider_.patients_.$id.lazy.tsx`
- Layout shell: `AppShell persona="provider"`

## Purpose

Provider view of the patient directory and individual patient workspace.

## Implementation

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

## Related Docs

- [`../admin/patients.md`](../admin/patients.md)
- [`./dashboard.md`](./dashboard.md)


---

## Source: README.md

# Provider Screens

Verified against `apps/web-vite/app/routes/_authenticated._provider*` and the shared provider shell.

## Persona Scope

- route group: `_authenticated._provider`
- layout file: `apps/web-vite/app/routes/_authenticated._provider.tsx`
- shell: `AppShell persona="provider"`
- sidebar config: `providerSidebarConfig` in `apps/web-vite/app/components/shell/provider-sidebar-config.ts`
- sidebar component: `ProviderSidebar.tsx` (wraps `AppSidebar` with provider config)

## Route Inventory

| Route | Route file | Primary screen entry | Owning feature | Right drawer | Doc status |
| --- | --- | --- | --- | --- | --- |
| `/provider` | `apps/web-vite/app/routes/_authenticated._provider.provider.lazy.tsx` | inline route composition (`ProviderDashboardPage` ~545 lines) with inline `WorklistItem`, `TaskStreamItem`, `SmartAlertItem`, `MetricPill`, `QuickActions` | provider + dashboard | available | documented |
| `/provider/patients` | `apps/web-vite/app/routes/_authenticated._provider.provider_.patients.lazy.tsx` | inline `ProviderPatientsPage` using `PatientsTable` from `components/tables/patients-table` | patients | available | documented |
| `/provider/patients/$id` | `apps/web-vite/app/routes/_authenticated._provider.provider_.patients_.$id.lazy.tsx` | `PatientWorkspace` from `apps/web-vite/app/components/patient/workspace/PatientWorkspace.tsx` | patients | available | documented |
| `/provider/schedule` | `apps/web-vite/app/routes/_authenticated._provider.provider_.schedule.lazy.tsx` | `SchedulePageContent` from `apps/web-vite/app/components/schedule/SchedulePageContent.tsx` | schedule | hidden for provider schedule route | documented |
| `/provider/settings` | `apps/web-vite/app/routes/_authenticated._provider.provider_.settings.lazy.tsx` | inline `ProviderSettingsPage` (~102 lines) | settings | available | documented |

## Notes

- provider dashboard is a large inline lazy route â€” all UI is route-local (no dedicated page-content component)
- provider patients list is inline in the route file; only the detail view delegates to `PatientWorkspace`
- provider schedule delegates to the shared `SchedulePageContent` component at `components/schedule/SchedulePageContent.tsx` (not under `pages/`)
- provider settings is inline in the route file
- all routes use TanStack Router flat file convention (`createLazyFileRoute`) under the `_authenticated._provider` layout

## Screen Docs

- [`dashboard.md`](./dashboard.md)
- [`patients.md`](./patients.md)
- [`schedule.md`](./schedule.md)
- [`settings.md`](./settings.md)


---

## Source: schedule.md

# Provider Schedule

- Route: `/provider/schedule`
- Route group: `_authenticated._provider`
- Layout file: `apps/web-vite/app/routes/_authenticated._provider.tsx`
- Route file: `apps/web-vite/app/routes/_authenticated._provider.provider_.schedule.lazy.tsx`
- Primary screen entry: `SchedulePageContent` from `apps/web-vite/app/components/schedule/SchedulePageContent.tsx`
- Layout shell: `AppShell persona="provider"`

## Purpose

Provider route for the shared schedule experience.

## Implementation

The route is a thin wrapper (~12 lines):

```tsx
function ProviderSchedulePage() {
  return <SchedulePageContent surface="provider" defaultView="week" />;
}
```

- `pendingComponent` is `ContentSkeleton`
- The actual schedule UI lives in the shared `SchedulePageContent` component
- **Note:** the import path is `components/schedule/SchedulePageContent.tsx` â€” not `components/schedule/pages/SchedulePageContent.tsx`

## Related Docs

- [`../admin/schedule.md`](../admin/schedule.md)


---

## Source: settings.md

# Provider Settings

- Route: `/provider/settings`
- Route group: `_authenticated._provider`
- Layout file: `apps/web-vite/app/routes/_authenticated._provider.tsx`
- Route file: `apps/web-vite/app/routes/_authenticated._provider.provider_.settings.lazy.tsx`
- Layout shell: `AppShell persona="provider"`

## Purpose

Provider route for profile preferences, notifications, and availability settings.

## Implementation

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

## Related Docs

- [`../admin/settings.md`](../admin/settings.md)
