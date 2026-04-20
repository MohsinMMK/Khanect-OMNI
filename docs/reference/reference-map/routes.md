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
| `/login` | `(auth)` | `apps/web-vite/app/routes/_auth.login.tsx` | `apps/web-vite/app/routes/_auth.login.lazy.tsx` | auth | `reference-only` |
| `/signup` | `(auth)` | `apps/web-vite/app/routes/_auth.signup.tsx` | `apps/web-vite/app/routes/_auth.signup.lazy.tsx` | auth | `reference-only` |
| `/consent/[id]` | `(auth)` | `apps/web-vite/app/routes/_auth.consent.$id.tsx` | `apps/web-vite/app/routes/_auth.consent.$id.lazy.tsx` | patients | `reference-only` |
| `/unauthorized` | `(auth)` | `apps/web-vite/app/routes/_auth.unauthorized.tsx` | unauthorized access page | auth | `reference-only` |

## Admin Routes

Route-group shell: `apps/web-vite/app/routes/_authenticated._admin.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/dashboard` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.dashboard.tsx` | `apps/web-vite/app/routes/_authenticated._admin.dashboard.lazy.tsx` | dashboard | [`covered`](../screen-specs/admin/dashboard.md) |
| `/staff` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.staff.tsx` | `apps/web-vite/app/routes/_authenticated._admin.staff.lazy.tsx` | staff | [`covered`](../screen-specs/admin/staff.md) |
| `/schedule` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.schedule.tsx` | `apps/web-vite/app/routes/_authenticated._admin.schedule.lazy.tsx` | schedule | [`covered`](../screen-specs/admin/schedule.md) |
| `/patients` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.patients.tsx` | `apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx` | patients | [`covered`](../screen-specs/admin/patients.md) |
| `/patients/new` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.patients.new.tsx` | same file | patients | [`covered`](../screen-specs/admin/patients.md) |
| `/patients/$id` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.patients.$id.lazy.tsx` | `PatientDetailPage` with tabs | patients | [`covered`](../screen-specs/admin/patients.md) |
| `/statistics` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.statistics.tsx` | `apps/web-vite/app/routes/_authenticated._admin.statistics.lazy.tsx` | statistics | [`covered`](../screen-specs/admin/statistics.md) |
| `/billing` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.billing.tsx` | `apps/web-vite/app/routes/_authenticated._admin.billing.lazy.tsx` | billing | [`covered`](../screen-specs/admin/billing.md) |
| `/documents` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.documents.tsx` | `apps/web-vite/app/routes/_authenticated._admin.documents.lazy.tsx` | documents | [`covered`](../screen-specs/admin/documents.md) |
| `/settings` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.settings.tsx` | same file | settings | [`covered`](../screen-specs/admin/settings.md) |
| `/compliance` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.compliance.tsx` | `apps/web-vite/app/routes/_authenticated._admin.compliance.lazy.tsx` | compliance | [`covered`](../screen-specs/admin/compliance.md) |
| `/api-docs` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.api-docs.tsx` | `apps/web-vite/app/routes/_authenticated._admin.api-docs.lazy.tsx` | dashboard | [`covered`](../screen-specs/admin/api-docs.md) |
| `/ai-assistant` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.ai-assistant.tsx` | `apps/web-vite/app/routes/_authenticated._admin.ai-assistant.lazy.tsx` | dashboard | [`covered`](../screen-specs/admin/ai-assistant.md) |

## Provider Routes

Route-group shell: `apps/web-vite/app/routes/_authenticated._provider.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/provider` | `_provider` | `apps/web-vite/app/routes/_authenticated._provider.provider.tsx` | `apps/web-vite/app/routes/_authenticated._provider.provider.lazy.tsx` | provider | [`covered`](../screen-specs/provider/dashboard.md) |
| `/provider/patients` | `_provider` | `apps/web-vite/app/routes/_authenticated._provider.provider.patients.tsx` | `apps/web-vite/app/routes/_authenticated._provider.provider.patients.lazy.tsx` | patients | [`covered`](../screen-specs/provider/patients.md) |
| `/provider/patients/$id` | `_provider` | `apps/web-vite/app/routes/_authenticated._provider.provider.patients.$id.tsx` | `apps/web-vite/app/routes/_authenticated._provider.provider.patients.$id.lazy.tsx` | patients | [`covered`](../screen-specs/provider/patients.md) |
| `/provider/schedule` | `_provider` | `apps/web-vite/app/routes/_authenticated._provider.provider.schedule.tsx` | `apps/web-vite/app/routes/_authenticated._provider.provider.schedule.lazy.tsx` | schedule | [`covered`](../screen-specs/provider/schedule.md) |
| `/provider/settings` | `_provider` | `apps/web-vite/app/routes/_authenticated._provider.provider.settings.tsx` | `apps/web-vite/app/routes/_authenticated._provider.provider.settings.lazy.tsx` | settings | [`covered`](../screen-specs/provider/settings.md) |

## Facilities Routes

Route-group shell: `apps/web-vite/app/routes/_authenticated._facilities.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/facilities` | `_facilities` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.tsx` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.lazy.tsx` | facilities | [`covered`](../screen-specs/facilities/my-jobs.md) |
| `/facilities/schedule` | `_facilities` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.schedule.tsx` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.schedule.lazy.tsx` | schedule | [`covered`](../screen-specs/facilities/schedule.md) |
| `/facilities/map` | `_facilities` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.map.tsx` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.map.lazy.tsx` | facilities | [`covered`](../screen-specs/facilities/location-map.md) |
| `/facilities/history` | `_facilities` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.history.tsx` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.history.lazy.tsx` | facilities | [`covered`](../screen-specs/facilities/history.md) |
| `/facilities/alerts` | `_facilities` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.alerts.tsx` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.alerts.lazy.tsx` | facilities | [`covered`](../screen-specs/facilities/alerts.md) |
| `/facilities/settings` | `_facilities` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.settings.tsx` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.settings.lazy.tsx` | settings | [`covered`](../screen-specs/facilities/settings.md) |

## Fulfillment Routes

Route-group shell: `apps/web-vite/app/routes/_authenticated._fulfillment.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/fulfillment` | `_fulfillment` | `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.tsx` | `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.lazy.tsx` | fulfillment | [`covered`](../screen-specs/fulfillment/fulfillment-board.md) |
| `/fulfillment/queue` | `_fulfillment` | `apps/web-vite/app/routes/_authenticated._fulfillment.queue.tsx` | `apps/web-vite/app/routes/_authenticated._fulfillment.queue.lazy.tsx` | fulfillment | [`covered`](../screen-specs/fulfillment/queue.md) |
| `/fulfillment/inventory` | `_fulfillment` | `apps/web-vite/app/routes/_authenticated._fulfillment.inventory.tsx` | `apps/web-vite/app/routes/_authenticated._fulfillment.inventory.lazy.tsx` | fulfillment | [`covered`](../screen-specs/fulfillment/inventory.md) |
| `/fulfillment/alerts` | `_fulfillment` | `apps/web-vite/app/routes/_authenticated._fulfillment.alerts.tsx` | `apps/web-vite/app/routes/_authenticated._fulfillment.alerts.lazy.tsx` | fulfillment | [`covered`](../screen-specs/fulfillment/alerts.md) |
| `/fulfillment/schedule` | `_fulfillment` | `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.schedule.tsx` | `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.schedule.lazy.tsx` | schedule | [`covered`](../screen-specs/fulfillment/schedule.md) |
| `/fulfillment/settings` | `_fulfillment` | `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.settings.tsx` | `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.settings.lazy.tsx` | settings | [`covered`](../screen-specs/fulfillment/settings.md) |

## Platform Routes

Route-group shell: `apps/web-vite/app/routes/_platform.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/platform` | `_platform` | `apps/web-vite/app/routes/_platform.platform.tsx` | `apps/web-vite/app/routes/_platform.platform.lazy.tsx` | platform-admin | [`covered`](../screen-specs/platform/overview.md) |
| `/platform/hospitals` | `_platform` | `apps/web-vite/app/routes/_platform.platform.hospitals.tsx` | `apps/web-vite/app/routes/_platform.platform.hospitals.lazy.tsx` | platform-admin | [`covered`](../screen-specs/platform/hospitals.md) |
| `/platform/hospitals/$id` | `_platform` | `apps/web-vite/app/routes/_platform.platform.hospitals.$id.tsx` | `apps/web-vite/app/routes/_platform.platform.hospitals.$id.lazy.tsx` | platform-admin | [`covered`](../screen-specs/platform/hospital-detail.md) |
| `/platform/users` | `_platform` | `apps/web-vite/app/routes/_platform.platform.users.tsx` | `apps/web-vite/app/routes/_platform.platform.users.lazy.tsx` | platform-admin | [`covered`](../screen-specs/platform/users.md) |
| `/platform/settings` | `_platform` | `apps/web-vite/app/routes/_platform.platform.settings.tsx` | `apps/web-vite/app/routes/_platform.platform.settings.lazy.tsx` | platform-admin | [`covered`](../screen-specs/platform/settings.md) |

## Voice Routes

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/voice` | `_authenticated` | `apps/web-vite/app/routes/_authenticated.voice.tsx` | `apps/web-vite/app/routes/_authenticated.voice.index.tsx` | voice | `missing` |

## Implementation Notes

- The app uses **TanStack Router file-based routing** with mixed flat and directory files
- Automatic code splitting is enabled by the TanStack bundler plugin; `.lazy.tsx` is only used when a route explicitly splits non-critical route config
- Route groups use underscore prefix (`_auth`, `_authenticated`, `_admin`, etc.) for layout organization
- Persona-based shells are defined in layout routes (`_authenticated._admin.tsx`, etc.)
- Components are colocated in `apps/web-vite/app/components/` by feature (not in separate `features/` folder)
- Server functions are in `apps/web-vite/app/lib/server-fns/` using `createServerFn`
