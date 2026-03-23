# Feature Ownership Map

Verified against `apps/web/src/features`.

## Feature Domains

| Feature folder | Primary purpose | Main entry points | Related docs |
| --- | --- | --- | --- |
| `auth` | client auth flows, tenant bootstrap, role context | `context/TenantContext.tsx`, `services/clientAuthService.ts`, `services/clientTenantService.ts` | `docs/auth/`, [`source-of-truth.md`](./source-of-truth.md) |
| `billing` | admin billing workspace | `components/BillingPage.tsx` | [`../screen-specs/admin/billing.md`](../screen-specs/admin/billing.md) |
| `compliance` | DPDP and ABDM compliance workspace | `components/ComplianceDashboard.tsx` and compliance panels | `missing screen spec` |
| `dashboard` | admin overview, analytics widgets, shared command palette, worklist pieces | `components/DashboardPageClient.tsx`, `components/StatsBentoCards.tsx`, `components/analytics/*` | [`../screen-specs/admin/dashboard.md`](../screen-specs/admin/dashboard.md) |
| `documents` | document library and base management | `components/DocumentsPage.tsx` | [`../screen-specs/admin/documents.md`](../screen-specs/admin/documents.md) |
| `facilities` | facilities queue widgets and alerts | `components/JobStream.tsx`, `components/JobCard.tsx`, `components/PriorityAlert.tsx` | [`../screen-specs/facilities/my-jobs.md`](../screen-specs/facilities/my-jobs.md) |
| `fulfillment` | fulfillment board, queue, and inventory surfaces | `components/KanbanBoard.tsx`, `components/ServiceQueue.tsx`, `components/InventoryAlerts.tsx` | [`../screen-specs/fulfillment/fulfillment-board.md`](../screen-specs/fulfillment/fulfillment-board.md) |
| `marketing` | landing page and public marketing shell | `components/landing-page.tsx` | `reference-map only` |
| `patients` | patient list, detail, registration, ABDM consent | `pages/PatientsIndexPageContent.tsx`, `pages/NewPatientPageContent.tsx`, `pages/PatientDetailsPageContent.tsx` | [`../screen-specs/admin/patients.md`](../screen-specs/admin/patients.md), [`../screen-specs/provider/patients.md`](../screen-specs/provider/patients.md) |
| `platform-admin` | cross-tenant platform administration | `pages/PlatformOverviewPage.tsx`, `pages/HospitalsPage.tsx`, `pages/HospitalDetailPage.tsx`, `pages/UsersPage.tsx`, `pages/PlatformSettingsPage.tsx` | `missing screen specs` |
| `provider` | provider dashboard widgets and copilot panels | `components/TaskStream.tsx`, `components/SmartAlerts.tsx`, provider copilot sidebars | [`../screen-specs/provider/dashboard.md`](../screen-specs/provider/dashboard.md) |
| `schedule` | shared schedule experience reused by multiple personas | `pages/SchedulePageContent.tsx` | [`../screen-specs/admin/schedule.md`](../screen-specs/admin/schedule.md) |
| `settings` | shared settings experience reused by multiple personas | `pages/SettingsPageContent.tsx`, `hooks/useColorTheme.ts` | [`../screen-specs/admin/settings.md`](../screen-specs/admin/settings.md) |
| `staff` | staff management surface and billing copilot | `components/StaffPageContent.tsx`, `components/StaffBillingCopilotSidebar.tsx` | [`../screen-specs/admin/staff.md`](../screen-specs/admin/staff.md) |
| `statistics` | route-driven reports and charts | `components/StatisticsControls.tsx`, `components/StatisticsActiveTab.tsx`, `lib/statistics-route-state.ts` | [`../screen-specs/admin/statistics.md`](../screen-specs/admin/statistics.md) |

## Ownership Rules

- Use `apps/web/src/app` to locate the route wrapper.
- Use the feature folder to locate the primary UI or page-content implementation.
- Use `screen-specs/` to document the UX contract only after the route-to-feature mapping is verified.

## Current Gaps

- `platform-admin` has live pages but no persona docs yet.
- `compliance` has a live admin route but no screen-spec doc yet.
- shared `schedule` and `settings` power multiple personas; current docs still center the admin perspective.
