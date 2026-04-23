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

- provider dashboard is a large inline lazy route — all UI is route-local (no dedicated page-content component)
- provider patients list is inline in the route file; only the detail view delegates to `PatientWorkspace`
- provider schedule delegates to the shared `SchedulePageContent` component at `components/schedule/SchedulePageContent.tsx` (not under `pages/`)
- provider settings is inline in the route file
- all routes use TanStack Router flat file convention (`createLazyFileRoute`) under the `_authenticated._provider` layout

## Screen Docs

- [`dashboard.md`](./dashboard.md)
- [`patients.md`](./patients.md)
- [`schedule.md`](./schedule.md)
- [`settings.md`](./settings.md)
