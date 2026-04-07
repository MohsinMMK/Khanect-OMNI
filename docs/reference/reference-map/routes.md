# Route Inventory

Verified against `apps/web-vite/app/routes`.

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
| `/` | root | `apps/web-vite/app/routes/index.tsx` | same file, public landing page with auth CTAs | marketing | `reference-only` |
| `/login` | `(auth)` | `apps/web-vite/app/routes/_auth.login.lazy.tsx` | same file, backed by Supabase browser auth | auth | `reference-only` |
| `/signup` | `(auth)` | `apps/web-vite/app/routes/_auth.signup.lazy.tsx` | same file, backed by Supabase browser auth and tenant lookup | auth | `reference-only` |
| `/consent/[id]` | `(auth)` | `apps/web-vite/app/routes/_auth.consent.$id.lazy.tsx` | patient consent approval route | patients | `reference-only` |
| `/unauthorized` | `(auth)` | `apps/web-vite/app/routes/_auth.unauthorized.tsx` | unauthorized access page | auth | `reference-only` |

## Admin Routes

Route-group shell: `apps/web-vite/app/routes/_authenticated._admin.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/dashboard` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.dashboard.lazy.tsx` | `DashboardPage` with `StatsBentoCards` | dashboard | [`covered`](../screen-specs/admin/dashboard.md) |
| `/staff` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.staff.lazy.tsx` | `StaffPageContent` with data table | staff | [`covered`](../screen-specs/admin/staff.md) |
| `/schedule` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.schedule.lazy.tsx` | `SchedulePageContent` with calendar | schedule | [`covered`](../screen-specs/admin/schedule.md) |
| `/patients` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.patients.index.lazy.tsx` | `PatientsIndexPage` with data table | patients | [`covered`](../screen-specs/admin/patients.md) |
| `/patients/new` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.patients.new.lazy.tsx` | `NewPatientPage` with form | patients | [`covered`](../screen-specs/admin/patients.md) |
| `/patients/$id` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.patients.$id.lazy.tsx` | `PatientDetailPage` with tabs | patients | [`covered`](../screen-specs/admin/patients.md) |
| `/statistics` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.statistics.lazy.tsx` | `StatisticsPage` with controls and tabs | statistics | [`covered`](../screen-specs/admin/statistics.md) |
| `/billing` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.billing.lazy.tsx` | `BillingPage` with table and stats | billing | [`covered`](../screen-specs/admin/billing.md) |
| `/documents` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.documents.lazy.tsx` | `DocumentsPage` with file management | documents | [`covered`](../screen-specs/admin/documents.md) |
| `/settings` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.settings.lazy.tsx` | `SettingsPage` with configuration | settings | [`covered`](../screen-specs/admin/settings.md) |
| `/compliance` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.compliance.lazy.tsx` | `ComplianceDashboard` with DPDP checks | compliance | [`covered`](../screen-specs/admin/compliance.md) |
| `/analytics` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.analytics.lazy.tsx` | `AnalyticsPage` with charts | dashboard | [`covered`](../screen-specs/admin/analytics.md) |
| `/api-docs` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.api-docs.lazy.tsx` | API documentation surface | dashboard | [`covered`](../screen-specs/admin/api-docs.md) |
| `/ai-assistant` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.ai-assistant.lazy.tsx` | AI chat interface with streaming | dashboard | [`covered`](../screen-specs/admin/ai-assistant.md) |

## Provider Routes

Route-group shell: `apps/web-vite/app/routes/_authenticated._provider.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/provider` | `_provider` | `apps/web-vite/app/routes/_authenticated._provider.index.lazy.tsx` | `ProviderDashboard` with patient overview | provider | [`covered`](../screen-specs/provider/dashboard.md) |
| `/provider/patients` | `_provider` | `apps/web-vite/app/routes/_authenticated._provider.patients.index.lazy.tsx` | `PatientsIndexPage` with provider view | patients | [`covered`](../screen-specs/provider/patients.md) |
| `/provider/patients/$id` | `_provider` | `apps/web-vite/app/routes/_authenticated._provider.patients.$id.lazy.tsx` | `PatientDetailPage` with clinical focus | patients | [`covered`](../screen-specs/provider/patients.md) |
| `/provider/schedule` | `_provider` | `apps/web-vite/app/routes/_authenticated._provider.schedule.lazy.tsx` | `SchedulePage` with provider calendar | schedule | [`covered`](../screen-specs/provider/schedule.md) |
| `/provider/settings` | `_provider` | `apps/web-vite/app/routes/_authenticated._provider.settings.lazy.tsx` | `SettingsPage` with provider preferences | settings | [`covered`](../screen-specs/provider/settings.md) |

## Facilities Routes

Route-group shell: `apps/web-vite/app/routes/_authenticated._facilities.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/facilities` | `_facilities` | `apps/web-vite/app/routes/_authenticated._facilities.index.lazy.tsx` | `FacilitiesHome` with job stream and alerts | facilities | [`covered`](../screen-specs/facilities/my-jobs.md) |
| `/facilities/schedule` | `_facilities` | `apps/web-vite/app/routes/_authenticated._facilities.schedule.lazy.tsx` | `SchedulePage` with facilities view | schedule | [`covered`](../screen-specs/facilities/schedule.md) |
| `/facilities/map` | `_facilities` | `apps/web-vite/app/routes/_authenticated._facilities.map.lazy.tsx` | `LocationMap` with facility locations | facilities | [`covered`](../screen-specs/facilities/location-map.md) |
| `/facilities/history` | `_facilities` | `apps/web-vite/app/routes/_authenticated._facilities.history.lazy.tsx` | `HistoryPage` with job history | facilities | [`covered`](../screen-specs/facilities/history.md) |
| `/facilities/alerts` | `_facilities` | `apps/web-vite/app/routes/_authenticated._facilities.alerts.lazy.tsx` | `AlertsPage` with priority alerts | facilities | [`covered`](../screen-specs/facilities/alerts.md) |
| `/facilities/settings` | `_facilities` | `apps/web-vite/app/routes/_authenticated._facilities.settings.lazy.tsx` | `SettingsPage` with facilities config | settings | [`covered`](../screen-specs/facilities/settings.md) |

## Fulfillment Routes

Route-group shell: `apps/web-vite/app/routes/_authenticated._fulfillment.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/fulfillment` | `_fulfillment` | `apps/web-vite/app/routes/_authenticated._fulfillment.index.lazy.tsx` | `FulfillmentBoard` with Kanban view | fulfillment | [`covered`](../screen-specs/fulfillment/fulfillment-board.md) |
| `/fulfillment/queue` | `_fulfillment` | `apps/web-vite/app/routes/_authenticated._fulfillment.queue.lazy.tsx` | `ServiceQueue` with order management | fulfillment | [`covered`](../screen-specs/fulfillment/queue.md) |
| `/fulfillment/inventory` | `_fulfillment` | `apps/web-vite/app/routes/_authenticated._fulfillment.inventory.lazy.tsx` | `InventoryPage` with stock alerts | fulfillment | [`covered`](../screen-specs/fulfillment/inventory.md) |
| `/fulfillment/alerts` | `_fulfillment` | `apps/web-vite/app/routes/_authenticated._fulfillment.alerts.lazy.tsx` | `AlertsPage` with inventory alerts | fulfillment | [`covered`](../screen-specs/fulfillment/alerts.md) |
| `/fulfillment/schedule` | `_fulfillment` | `apps/web-vite/app/routes/_authenticated._fulfillment.schedule.lazy.tsx` | `SchedulePage` with fulfillment calendar | schedule | [`covered`](../screen-specs/fulfillment/schedule.md) |
| `/fulfillment/settings` | `_fulfillment` | `apps/web-vite/app/routes/_authenticated._fulfillment.settings.lazy.tsx` | `SettingsPage` with fulfillment config | settings | [`covered`](../screen-specs/fulfillment/settings.md) |

## Platform Routes

Route-group shell: `apps/web-vite/app/routes/_platform.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/platform` | `_platform` | `apps/web-vite/app/routes/_platform.index.lazy.tsx` | `PlatformOverview` with hospital stats | platform-admin | [`covered`](../screen-specs/platform/overview.md) |
| `/platform/hospitals` | `_platform` | `apps/web-vite/app/routes/_platform.hospitals.index.lazy.tsx` | `HospitalsPage` with hospital list | platform-admin | [`covered`](../screen-specs/platform/hospitals.md) |
| `/platform/hospitals/$id` | `_platform` | `apps/web-vite/app/routes/_platform.hospitals.$id.lazy.tsx` | `HospitalDetailPage` with management | platform-admin | [`covered`](../screen-specs/platform/hospital-detail.md) |
| `/platform/users` | `_platform` | `apps/web-vite/app/routes/_platform.users.lazy.tsx` | `UsersPage` with cross-tenant users | platform-admin | [`covered`](../screen-specs/platform/users.md) |
| `/platform/settings` | `_platform` | `apps/web-vite/app/routes/_platform.settings.lazy.tsx` | `PlatformSettings` with global config | platform-admin | [`covered`](../screen-specs/platform/settings.md) |

## Voice Routes

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/voice` | `_authenticated` | `apps/web-vite/app/routes/_authenticated.voice.lazy.tsx` | `VoicePage` with LiveKit integration | voice | `missing` |

## Implementation Notes

- All routes use **TanStack Router file-based routing** with `.lazy.tsx` suffix for code splitting
- Route groups use underscore prefix (`_auth`, `_authenticated`, `_admin`, etc.) for layout organization
- Persona-based shells are defined in layout routes (`_authenticated._admin.tsx`, etc.)
- Components are colocated in `apps/web-vite/app/components/` by feature (not in separate `features/` folder)
- Server functions are in `apps/web-vite/app/lib/server-fns/` using `createServerFn`
