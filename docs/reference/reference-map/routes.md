# Route Inventory

Verified against `apps/web/src/app`.

## Coverage Legend

| Status | Meaning |
| --- | --- |
| `covered` | dedicated screen spec exists |
| `partial` | only part of the surface is documented |
| `reference-only` | intentionally documented here, not under persona specs |
| `missing` | route exists but no screen-spec doc exists yet |

## Public and Auth Routes

These routes are intentionally tracked here instead of under `screen-specs/`.

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/` | root | `apps/web/src/app/page.tsx` | `apps/web/src/features/marketing/components/landing-page.tsx` | marketing | `reference-only` |
| `/login` | `(auth)` | `apps/web/src/app/(auth)/login/page.tsx` | same file, backed by `clientAuthService` | auth | `reference-only` |
| `/signup` | `(auth)` | `apps/web/src/app/(auth)/signup/page.tsx` | same file, backed by `clientAuthService` and `clientTenantService` | auth | `reference-only` |
| `/consent/[id]` | `(auth)` | `apps/web/src/app/(auth)/consent/[id]/page.tsx` | `apps/web/src/features/patients/components/abdm/PatientConsentApprovalPage.tsx` | patients | `reference-only` |

## Admin Routes

Route-group shell: `apps/web/src/app/(dashboard)/layout.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/dashboard` | `(dashboard)` | `apps/web/src/app/(dashboard)/dashboard/page.tsx` | `DashboardPageClient` + `StatsBentoCards` | dashboard | [`covered`](../screen-specs/admin/dashboard.md) |
| `/staff` | `(dashboard)` | `apps/web/src/app/(dashboard)/staff/page.tsx` | `apps/web/src/features/staff/components/StaffPageContent.tsx` | staff | [`covered`](../screen-specs/admin/staff.md) |
| `/schedule` | `(dashboard)` | `apps/web/src/app/(dashboard)/schedule/page.tsx` | `apps/web/src/features/schedule/pages/SchedulePageContent.tsx` | schedule | [`covered`](../screen-specs/admin/schedule.md) |
| `/patients` | `(dashboard)` | `apps/web/src/app/(dashboard)/patients/page.tsx` | `apps/web/src/features/patients/pages/PatientsIndexPageContent.tsx` | patients | [`covered`](../screen-specs/admin/patients.md) |
| `/patients/new` | `(dashboard)` | `apps/web/src/app/(dashboard)/patients/new/page.tsx` | `apps/web/src/features/patients/pages/NewPatientPageContent.tsx` | patients | [`covered`](../screen-specs/admin/patients.md) |
| `/patients/[id]` | `(dashboard)` | `apps/web/src/app/(dashboard)/patients/[id]/page.tsx` | `apps/web/src/features/patients/pages/PatientDetailsPageContent.tsx` | patients | [`covered`](../screen-specs/admin/patients.md) |
| `/statistics` | `(dashboard)` | `apps/web/src/app/(dashboard)/statistics/page.tsx` | route-level composition with `StatisticsControls` and `StatisticsActiveTab` | statistics | [`covered`](../screen-specs/admin/statistics.md) |
| `/billing` | `(dashboard)` | `apps/web/src/app/(dashboard)/billing/page.tsx` | `apps/web/src/features/billing/components/BillingPage.tsx` | billing | [`covered`](../screen-specs/admin/billing.md) |
| `/documents` | `(dashboard)` | `apps/web/src/app/(dashboard)/documents/page.tsx` | `apps/web/src/features/documents/components/DocumentsPage.tsx` | documents | [`covered`](../screen-specs/admin/documents.md) |
| `/settings` | `(dashboard)` | `apps/web/src/app/(dashboard)/settings/page.tsx` | `apps/web/src/features/settings/pages/SettingsPageContent.tsx` | settings | [`covered`](../screen-specs/admin/settings.md) |
| `/compliance` | `(dashboard)` | `apps/web/src/app/(dashboard)/compliance/page.tsx` | `apps/web/src/features/compliance/components/ComplianceDashboard.tsx` | compliance | [`covered`](../screen-specs/admin/compliance.md) |
| `/analytics` | `(dashboard)` | `apps/web/src/app/(dashboard)/analytics/page.tsx` | route-level composition with analytics dashboard components | dashboard | [`covered`](../screen-specs/admin/analytics.md) |
| `/api-docs` | `(dashboard)` | `apps/web/src/app/(dashboard)/api-docs/page.tsx` | same file, inline admin surface | dashboard | [`covered`](../screen-specs/admin/api-docs.md) |
| `/ai-assistant` | `(dashboard)` | `apps/web/src/app/(dashboard)/ai-assistant/page.tsx` | same file, inline admin surface | dashboard | [`covered`](../screen-specs/admin/ai-assistant.md) |

## Provider Routes

Route-group shell: `apps/web/src/app/(provider)/layout.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/provider` | `(provider)` | `apps/web/src/app/(provider)/provider/page.tsx` | same file, composed from provider and dashboard components | provider | [`covered`](../screen-specs/provider/dashboard.md) |
| `/provider/patients` | `(provider)` | `apps/web/src/app/(provider)/provider/patients/page.tsx` | `apps/web/src/features/patients/pages/PatientsIndexPageContent.tsx` | patients | [`covered`](../screen-specs/provider/patients.md) |
| `/provider/patients/[id]` | `(provider)` | `apps/web/src/app/(provider)/provider/patients/[id]/page.tsx` | `apps/web/src/features/patients/pages/PatientDetailsPageContent.tsx` | patients | [`covered`](../screen-specs/provider/patients.md) |
| `/provider/schedule` | `(provider)` | `apps/web/src/app/(provider)/provider/schedule/page.tsx` | `apps/web/src/features/schedule/pages/SchedulePageContent.tsx` | schedule | [`covered`](../screen-specs/provider/schedule.md) |
| `/provider/settings` | `(provider)` | `apps/web/src/app/(provider)/provider/settings/page.tsx` | `apps/web/src/features/settings/pages/SettingsPageContent.tsx` | settings | [`covered`](../screen-specs/provider/settings.md) |

## Facilities Routes

Route-group shell: `apps/web/src/app/(facilities)/layout.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/facilities` | `(facilities)` | `apps/web/src/app/(facilities)/facilities/page.tsx` | same file, composed from `JobStream` and `PriorityAlert` | facilities | [`covered`](../screen-specs/facilities/my-jobs.md) |
| `/facilities/schedule` | `(facilities)` | `apps/web/src/app/(facilities)/facilities/schedule/page.tsx` | `apps/web/src/features/schedule/pages/SchedulePageContent.tsx` | schedule | [`covered`](../screen-specs/facilities/schedule.md) |
| `/facilities/map` | `(facilities)` | `apps/web/src/app/(facilities)/facilities/map/page.tsx` | same file, inline map surface | facilities | [`covered`](../screen-specs/facilities/location-map.md) |
| `/facilities/history` | `(facilities)` | `apps/web/src/app/(facilities)/facilities/history/page.tsx` | same file, inline history surface | facilities | [`covered`](../screen-specs/facilities/history.md) |
| `/facilities/alerts` | `(facilities)` | `apps/web/src/app/(facilities)/facilities/alerts/page.tsx` | same file with `PriorityAlert` | facilities | [`covered`](../screen-specs/facilities/alerts.md) |
| `/facilities/settings` | `(facilities)` | `apps/web/src/app/(facilities)/facilities/settings/page.tsx` | `apps/web/src/features/settings/pages/SettingsPageContent.tsx` | settings | [`covered`](../screen-specs/facilities/settings.md) |

## Fulfillment Routes

Route-group shell: `apps/web/src/app/(fulfillment)/layout.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/fulfillment` | `(fulfillment)` | `apps/web/src/app/(fulfillment)/fulfillment/page.tsx` | `apps/web/src/features/fulfillment/components/KanbanBoard.tsx` | fulfillment | [`covered`](../screen-specs/fulfillment/fulfillment-board.md) |
| `/queue` | `(fulfillment)` | `apps/web/src/app/(fulfillment)/queue/page.tsx` | `apps/web/src/features/fulfillment/components/ServiceQueue.tsx` | fulfillment | [`covered`](../screen-specs/fulfillment/queue.md) |
| `/inventory` | `(fulfillment)` | `apps/web/src/app/(fulfillment)/inventory/page.tsx` | `apps/web/src/features/fulfillment/components/InventoryAlerts.tsx` | fulfillment | [`covered`](../screen-specs/fulfillment/inventory.md) |
| `/alerts` | `(fulfillment)` | `apps/web/src/app/(fulfillment)/alerts/page.tsx` | `apps/web/src/features/fulfillment/components/InventoryAlerts.tsx` | fulfillment | [`covered`](../screen-specs/fulfillment/alerts.md) |
| `/fulfillment/schedule` | `(fulfillment)` | `apps/web/src/app/(fulfillment)/fulfillment/schedule/page.tsx` | `apps/web/src/features/schedule/pages/SchedulePageContent.tsx` | schedule | [`covered`](../screen-specs/fulfillment/schedule.md) |
| `/fulfillment/settings` | `(fulfillment)` | `apps/web/src/app/(fulfillment)/fulfillment/settings/page.tsx` | `apps/web/src/features/settings/pages/SettingsPageContent.tsx` | settings | [`covered`](../screen-specs/fulfillment/settings.md) |

## Platform Routes

Route-group shell: `apps/web/src/app/(platform)/layout.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/platform` | `(platform)` | `apps/web/src/app/(platform)/platform/page.tsx` | `apps/web/src/features/platform-admin/pages/PlatformOverviewPage.tsx` | platform-admin | [`covered`](../screen-specs/platform/overview.md) |
| `/platform/hospitals` | `(platform)` | `apps/web/src/app/(platform)/platform/hospitals/page.tsx` | `apps/web/src/features/platform-admin/pages/HospitalsPage.tsx` | platform-admin | [`covered`](../screen-specs/platform/hospitals.md) |
| `/platform/hospitals/[id]` | `(platform)` | `apps/web/src/app/(platform)/platform/hospitals/[id]/page.tsx` | `apps/web/src/features/platform-admin/pages/HospitalDetailPage.tsx` | platform-admin | [`covered`](../screen-specs/platform/hospital-detail.md) |
| `/platform/users` | `(platform)` | `apps/web/src/app/(platform)/platform/users/page.tsx` | `apps/web/src/features/platform-admin/pages/UsersPage.tsx` | platform-admin | [`covered`](../screen-specs/platform/users.md) |
| `/platform/settings` | `(platform)` | `apps/web/src/app/(platform)/platform/settings/page.tsx` | `apps/web/src/features/platform-admin/pages/PlatformSettingsPage.tsx` | platform-admin | [`covered`](../screen-specs/platform/settings.md) |

## Live Implementation Notes

- Admin, provider, facilities, and fulfillment routes are grouped by persona, but only some pages delegate to dedicated `features/*/pages/*PageContent.tsx` files.
- Platform routes are fully page-backed from `features/platform-admin/pages/*`, but they use a separate layout path from the persona shells.
- `sidebar-config.ts` currently exposes admin links for `/education`, `/articles`, and `/chats`, but there are no matching App Router pages under `apps/web/src/app`.
- Some admin pages inside `(dashboard)` also wrap `UniversalLayout` directly in the page file. Those should be treated as implementation exceptions, not the standard shell model.
