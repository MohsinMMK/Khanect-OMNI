# Provider Screens

Verified against `apps/web/src/app/(provider)` and the shared provider shell.

## Persona Scope

- route group: `(provider)`
- layout file: `apps/web/src/app/(provider)/layout.tsx`
- shell: `UniversalLayout persona="provider"`
- sidebar config: `providerSidebarConfig`
- right drawer: available through `RightSidebarDrawer`

## Route Inventory

| Route | Wrapper file | Primary screen entry | Owning feature | Right drawer | Doc status |
| --- | --- | --- | --- | --- | --- |
| `/provider` | `apps/web/src/app/(provider)/provider/page.tsx` | inline route composition with `ClinicalWorklistPanel`, `TaskStream`, and `SmartAlerts` | provider + dashboard | available | documented |
| `/provider/patients` | `apps/web/src/app/(provider)/provider/patients/page.tsx` | `apps/web/src/features/patients/pages/PatientsIndexPageContent.tsx` | patients | available | documented |
| `/provider/patients/[id]` | `apps/web/src/app/(provider)/provider/patients/[id]/page.tsx` | `apps/web/src/features/patients/pages/PatientDetailsPageContent.tsx` | patients | available | documented |
| `/provider/schedule` | `apps/web/src/app/(provider)/provider/schedule/page.tsx` | `apps/web/src/features/schedule/pages/SchedulePageContent.tsx` | schedule | hidden for provider schedule route | documented |
| `/provider/settings` | `apps/web/src/app/(provider)/provider/settings/page.tsx` | `apps/web/src/features/settings/pages/SettingsPageContent.tsx` | settings | available | documented |

## Notes

- provider dashboard remains route-local composition rather than a dedicated `pages/*PageContent.tsx` file
- provider patient, schedule, and settings routes mostly reuse shared feature screens
- provider-specific copilot behavior lives in the shared `RightSidebarDrawer`

## Screen Docs

- [`dashboard.md`](./dashboard.md)
- [`patients.md`](./patients.md)
- [`schedule.md`](./schedule.md)
- [`settings.md`](./settings.md)
