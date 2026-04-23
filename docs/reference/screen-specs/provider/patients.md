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

### `/provider/patients` — Patient Directory

Inline route component `ProviderPatientsPage` (~85 lines):

- Uses `patientsListQueryOptions` (sort by name, limit 100)
- Local state: `searchQuery` for client-side filtering
- Filter fields: `first_name`, `last_name`, `email`, `phone`, `abha_id`
- Renders `PatientsTable` from `apps/web-vite/app/components/tables/patients-table`
- `onNavigate` handler pushes to `/provider/patients/$id`
- UI includes search input, patient count, and a "Provider View" read-only badge

### `/provider/patients/$id` — Patient Detail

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
