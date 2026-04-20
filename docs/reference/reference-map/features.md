# Feature Ownership Map

Verified against the current `apps/web-vite` route and feature ownership model.

## Feature Domains

| Feature folder | Primary purpose | Main entry points | Related docs |
| --- | --- | --- | --- |
| `auth` | client auth flows, tenant bootstrap, role context | `context/TenantContext.tsx`, `services/clientAuthService.ts`, `services/clientTenantService.ts` | `docs/auth/`, [`source-of-truth.md`](./source-of-truth.md) |
| `billing` | admin billing workspace | `components/BillingPage.tsx` | [`../screen-specs/admin/billing.md`](../screen-specs/admin/billing.md) |
| `compliance` | DPDP and ABDM compliance workspace | `components/ComplianceDashboard.tsx` and compliance panels | [`../screen-specs/admin/compliance.md`](../screen-specs/admin/compliance.md) |
| `dashboard` | admin overview, analytics widgets, shared command palette, worklist pieces | `components/DashboardPageClient.tsx`, `components/StatsBentoCards.tsx`, `components/analytics/*` | [`../screen-specs/admin/dashboard.md`](../screen-specs/admin/dashboard.md), [`../screen-specs/admin/statistics.md`](../screen-specs/admin/statistics.md) |
| `documents` | document library and base management | `components/DocumentsPage.tsx` | [`../screen-specs/admin/documents.md`](../screen-specs/admin/documents.md) |
| `facilities` | facilities queue widgets and alerts | `components/JobStream.tsx`, `components/JobCard.tsx`, `components/PriorityAlert.tsx` | [`../screen-specs/facilities/my-jobs.md`](../screen-specs/facilities/my-jobs.md), [`../screen-specs/facilities/alerts.md`](../screen-specs/facilities/alerts.md), [`../screen-specs/facilities/location-map.md`](../screen-specs/facilities/location-map.md) |
| `fulfillment` | fulfillment board, queue, and inventory surfaces | `components/KanbanBoard.tsx`, `components/ServiceQueue.tsx`, `components/InventoryAlerts.tsx` | [`../screen-specs/fulfillment/fulfillment-board.md`](../screen-specs/fulfillment/fulfillment-board.md), [`../screen-specs/fulfillment/queue.md`](../screen-specs/fulfillment/queue.md), [`../screen-specs/fulfillment/inventory.md`](../screen-specs/fulfillment/inventory.md), [`../screen-specs/fulfillment/alerts.md`](../screen-specs/fulfillment/alerts.md) |
| `marketing` | public root landing page and auth entry surface | `apps/web-vite/app/routes/index.tsx` | `reference-map only` |
| `patients` | patient list, detail, registration, ABDM consent | `pages/PatientsIndexPageContent.tsx`, `pages/NewPatientPageContent.tsx`, `pages/PatientDetailsPageContent.tsx` | [`../screen-specs/admin/patients.md`](../screen-specs/admin/patients.md), [`../screen-specs/provider/patients.md`](../screen-specs/provider/patients.md) |
| `platform-admin` | cross-tenant platform administration | `pages/PlatformOverviewPage.tsx`, `pages/HospitalsPage.tsx`, `pages/HospitalDetailPage.tsx`, `pages/UsersPage.tsx`, `pages/PlatformSettingsPage.tsx` | [`../screen-specs/platform/overview.md`](../screen-specs/platform/overview.md), [`../screen-specs/platform/hospitals.md`](../screen-specs/platform/hospitals.md), [`../screen-specs/platform/hospital-detail.md`](../screen-specs/platform/hospital-detail.md), [`../screen-specs/platform/users.md`](../screen-specs/platform/users.md), [`../screen-specs/platform/settings.md`](../screen-specs/platform/settings.md) |
| `provider` | provider dashboard widgets and copilot panels | `components/TaskStream.tsx`, `components/SmartAlerts.tsx`, provider copilot sidebars | [`../screen-specs/provider/dashboard.md`](../screen-specs/provider/dashboard.md) |
| `schedule` | shared schedule experience reused by multiple personas | `pages/SchedulePageContent.tsx` | [`../screen-specs/admin/schedule.md`](../screen-specs/admin/schedule.md), [`../screen-specs/provider/schedule.md`](../screen-specs/provider/schedule.md), [`../screen-specs/facilities/schedule.md`](../screen-specs/facilities/schedule.md), [`../screen-specs/fulfillment/schedule.md`](../screen-specs/fulfillment/schedule.md) |
| `settings` | shared settings experience reused by multiple personas | `pages/SettingsPageContent.tsx`, `hooks/useColorTheme.ts` | [`../screen-specs/admin/settings.md`](../screen-specs/admin/settings.md), [`../screen-specs/provider/settings.md`](../screen-specs/provider/settings.md), [`../screen-specs/facilities/settings.md`](../screen-specs/facilities/settings.md), [`../screen-specs/fulfillment/settings.md`](../screen-specs/fulfillment/settings.md) |
| `staff` | staff management surface and billing copilot | `components/StaffPageContent.tsx`, `components/StaffBillingCopilotSidebar.tsx` | [`../screen-specs/admin/staff.md`](../screen-specs/admin/staff.md) |
| `statistics` | route-driven reports, executive insight strip, and headless dashboard tabs | `components/statistics/StatisticsReportsDashboard.tsx`, `lib/server-fns/statistics.ts`, `lib/statistics/reporting-view-model.ts` | [`../screen-specs/admin/statistics.md`](../screen-specs/admin/statistics.md) |

## Ownership Rules

- Use `apps/web-vite/app/app` to locate the route wrapper.
- Use the feature folder to locate the primary UI or page-content implementation.
- Use `screen-specs/` to document the UX contract only after the route-to-feature mapping is verified.

## Current Gaps

- no uncovered feature-domain screen specs remain in the current web route tree
- keep this map synchronized when a feature adds a new page entry without a matching screen-spec update
