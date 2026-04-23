# Admin Patients

- Routes:
  - `/patients`
  - `/patients/new`
  - `/patients/$id`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx` (inline `PatientsPage`)
  - `apps/web-vite/app/routes/_authenticated._admin.patients.new.tsx` (inline `NewPatientPage`) — **no `.lazy.tsx` variant**
  - `apps/web-vite/app/routes/_authenticated._admin.patients.$id.lazy.tsx` (inline `PatientDetailPage`)
- Layout shell: `AdminSidebar` shell

## Purpose

Admin patient workspace covering list management, patient registration, and detailed patient records.

## Current Screen Split

| Route | Page Component | Location | Notes |
| --- | --- | --- | --- |
| `/patients` | `PatientsPage` | inline in `_authenticated._admin.patients.lazy.tsx` | list and search surface |
| `/patients/new` | `NewPatientPage` | inline in `_authenticated._admin.patients.new.tsx` | intake and registration |
| `/patients/$id` | `PatientDetailPage` | inline in `_authenticated._admin.patients.$id.lazy.tsx` | detailed patient view with tabs |

## Key Components

Components are imported from `apps/web-vite/app/components/patient/` (**singular**, not `patients/`):

### List View Components (`/patients`)
- `PatientStatusTabs` - Status filtering tabs (all, active, admitted, discharged, critical)
- `PatientToolbar` - Search, view toggle, filter button, and "Add Patient" button
- `PatientDataTable` - Data table with selection and actions
- `PatientGrid` - Card grid view alternative
- `PatientViewSheet` - Side panel for viewing patient details
- `PatientEditSheet` - Side panel for editing/adding patients

### Detail View Components (`/patients/$id`)
- `PatientDetailHeader` - Header with patient info and quick actions
- `PatientInformationTab` - Patient demographics and info
- `AppointmentHistoryTab` - Historical appointments
- `NextTreatmentTab` - Upcoming treatment plans
- `MedicalRecordTab` - Medical records

### Other Patient Components
- `PatientRecordPageContent` - Standalone record page component (exists in `components/patient/` but not used by admin routes)
- `PatientCard` - Individual patient card for grid view
- `DentalChart` - Odontogram visualization

## Key Dependencies

- `apps/web-vite/app/components/patient/index.ts` - Barrel exports for patient components
- `apps/web-vite/app/components/patient/PatientStatusTabs.tsx`
- `apps/web-vite/app/components/patient/PatientToolbar.tsx`
- `apps/web-vite/app/components/patient/PatientDataTable.tsx`
- `apps/web-vite/app/components/patient/PatientGrid.tsx`
- `apps/web-vite/app/components/patient/PatientViewSheet.tsx`
- `apps/web-vite/app/components/patient/PatientEditSheet.tsx`
- `apps/web-vite/app/components/patient/PatientDetailHeader.tsx`
- `apps/web-vite/app/components/patient/tabs/PatientInformationTab.tsx`
- `apps/web-vite/app/components/patient/tabs/AppointmentHistoryTab.tsx`
- `apps/web-vite/app/components/patient/tabs/NextTreatmentTab.tsx`
- `apps/web-vite/app/components/patient/tabs/MedicalRecordTab.tsx`
- `apps/web-vite/app/components/forms/form-hook.ts` - `useAppForm` (used on `/patients/new`)
- `apps/web-vite/app/components/forms/field.tsx` - `FieldGroup`
- `apps/web-vite/app/lib/server-fns/patients.ts` - Server functions for CRUD
- `apps/web-vite/app/lib/admin-table-queries.ts` - `adminPatientsListQuery`

## Implementation Notes

- All three patient routes define their page components **inline** in the route file; there are no separate `PatientsIndexPageContent`, `NewPatientPageContent`, or `PatientDetailsPageContent` files
- The `/patients/new` route uses `createFileRoute` (not `createLazyFileRoute`) and has no `.lazy.tsx` counterpart
- The `/patients` list view uses URL search params for `status` and `view` state
- Both admin and provider patient routes reuse the same `components/patient/*` components
- Right drawer availability comes from the shell, but the patient docs should not assume it is part of the primary patient workflow

## Related Docs

- [`../provider/patients.md`](../provider/patients.md)
- [`../../components/README.md`](../../components/README.md)
